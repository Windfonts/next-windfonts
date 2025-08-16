import { NextRequest, NextResponse } from 'next/server';
import { APP_CONFIG, OSS_CONFIG } from '@/lib/config';
import { getFontFamilyName } from '@/utils/fontHelper';
import Logger from '@/lib/logger';

// 强制动态渲染
export const dynamic = 'force-dynamic';

/**
 * Google Fonts 风格的 CSS API - 简化版本（不依赖数据库）
 * 支持格式：
 * /api/css?family=FontName:wght@400;700&subset={直接指定变体，优先级大于wght}&lang={是否需要纯中文字符，需要传zh}
 * /api/css?family=FontName1:wght@{100-900多权重以","或";"分隔}|FontName2:wght@700&subset={直接指定变体，优先级大于wght}&lang=zh
 * 注意：字体名称大小写严格匹配，只返回 CSS 格式
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    const familyParam = searchParams.get('family');
    const lang = searchParams.get('lang');
    const subsetOverride = searchParams.get('subset'); // 直接指定具体的子族名，例如 "Regular"、"BoldItalic"
    // 只支持 CSS 格式返回

    if (!familyParam) {
      return new NextResponse('/* 缺少必需参数: family */', {
        status: 400,
        headers: {
          'Content-Type': 'text/css; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store',
        },
      });
    }

    const { families, hasLangZh } = parseFamilyParam(familyParam);
    const cssParts: string[] = [];
    const failedFonts: string[] = [];

    // 如果检测到任何字体包含 :lang@zh 参数，自动设置 lang=zh
    const effectiveLang = hasLangZh ? 'zh' : lang;

    for (const { name, weights } of families) {
      if (subsetOverride) {
        // subset 覆盖权重大于 wght/ital，只输出该子族 CSS
        try {
          const css = await generateCSSResponse(name, subsetOverride, effectiveLang);
          cssParts.push(css);
        } catch (e) {
          const errorMsg = e instanceof Error ? e.message : '未知错误';
          failedFonts.push(`${name}/${subsetOverride}: ${errorMsg}`);
        }
      } else {
        // 逐个权重处理，并根据权重推导子族

        for (const w of weights) {
          const sub = inferSubfamilyFromWeightStyle(w);
          try {
            const css = await generateCSSResponse(name, sub, effectiveLang);
            cssParts.push(css);
          } catch (e) {
            const errorMsg = e instanceof Error ? e.message : '未知错误';
            failedFonts.push(`${name}/${sub} (w=${w}): ${errorMsg}`);
          }
        }
        // 若未提供任何有效权重，回退到 Regular
        if (weights.length === 0) {
          try {
            const css = await generateCSSResponse(name, 'Regular', effectiveLang);
            cssParts.push(css);
          } catch (e) {
            const errorMsg = e instanceof Error ? e.message : '未知错误';
            failedFonts.push(`${name}/Regular (fallback): ${errorMsg}`);
          }
        }
      }
    }

    // 全部失败时，返回404错误
    if (cssParts.length === 0) {
      return new NextResponse('/* No CSS could be generated for specified fonts */', {
        status: 404,
        headers: {
          'Content-Type': 'text/css; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store',
        },
      });
    }

    const cssBundle = cssParts.join('\n\n');

    return new NextResponse(cssBundle, {
      status: 200,
      headers: {
        'Content-Type': 'text/css; charset=utf-8',
        'Cache-Control': 'no-store',
        // 'Cache-Control': 'public, max-age=31536000, immutable',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error: any) {
    Logger.error('CSS API 错误:', error);
    return new NextResponse('/* 内部服务器错误 */', {
      status: 500,
      headers: {
        'Content-Type': 'text/css; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store',
      },
    });
  }
}

/**
 * 解析 family 参数
 * 支持格式：
 * - FontName:wght@400;700
 * - FontName1:wght@400|FontName2:wght@700
 */
function parseFamilyParam(familyParam: string) {
  const families = familyParam.split('|');
  let hasLangZh = false;

  const parsedFamilies = families.map((family) => {
    const [name, styleSpec] = family.split(':');
    const fontName = name.replace(/\+/g, ' '); // 替换 + 为空格

    let weights = [] as string[]; // 不默认填充，交由上层兜底
    let lang = null;

    if (styleSpec) {
      // 支持 wght@ 和 lang@ ，分隔符支持","或";"
      const specs = styleSpec.split(':');

      for (const spec of specs) {
        if (spec.startsWith('wght@')) {
          weights = spec.substring(5).split(/[;,]+/);
        } else if (spec.startsWith('lang@')) {
          lang = spec.substring(5);
          if (lang === 'zh') {
            hasLangZh = true;
          }
        } else if (/^[0-9,;]+$/.test(spec)) {
          // 旧语法：直接的权重列表，如 "300,400,700" 或 "300;400;700"
          weights = spec.split(/[;,]+/);
        }
      }
    }

    return { name: fontName, weights, lang };
  });

  return { families: parsedFamilies, hasLangZh };
}

/**
 * 根据权重和样式推断子族名
 * 注意：返回的子族名称大小写严格按照OSS存储路径格式
 */
function inferSubfamilyFromWeightStyle(
  weight: string
): string {
  // 如果权重参数是纯数字，则进行映射推导
  if (/^\d+$/.test(weight)) {
    // 权重映射 - 使用标准的字体子族命名规范
    const weightMap: Record<string, string> = {
      100: 'Thin',
      200: 'ExtraLight',
      300: 'Light',
      400: 'Regular',
      500: 'Medium',
      600: 'SemiBold',
      700: 'Bold',
      800: 'ExtraBold',
      900: 'Black',
    };

    // 获取基础权重名称
    return (weightMap as any)[weight] || 'Regular';
  }

  // 如果已经是字符串形式的权重名称，直接返回
  return weight;
}

/**
 * 为@font-face规则添加font-weight属性
 */
function addFontWeightToFontFace(cssContent: string, subset: string): string {
  // 字重名称到数字的映射
  const weightMap: Record<string, string> = {
    thin: '100',
    extralight: '200',
    light: '300',
    regular: '400',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
    heavy: '900',
  };

  // 获取字重数字值
  const getFontWeight = (subsetName: string): string => {
    const lowerSubset = subsetName.toLowerCase();

    // 如果已经是数字，直接返回
    if (/^\d+$/.test(lowerSubset)) {
      return lowerSubset;
    }

    // 查找匹配的字重名称
    for (const [name, weight] of Object.entries(weightMap)) {
      if (lowerSubset.includes(name)) {
        return weight;
      }
    }

    // 默认返回400
    return '400';
  };

  const fontWeight = getFontWeight(subset);

  // 使用正则表达式匹配@font-face规则并添加font-weight属性
  return cssContent.replace(
    /@font-face\s*\{([^}]+)\}/g,
    (match, content) => {
      // 检查是否已经包含font-weight属性
      if (content.includes('font-weight:')) {
        return match;
      }

      // 在最后一个属性后添加font-weight
      const trimmedContent = content.trim();
      const hasTrailingSemicolon = trimmedContent.endsWith(';');
      const fontWeightDeclaration = `font-weight: ${fontWeight};`;

      if (hasTrailingSemicolon) {
        return `@font-face {${trimmedContent} ${fontWeightDeclaration}}`;
      }
      return `@font-face {${trimmedContent}; ${fontWeightDeclaration}}`;
    }
  );
}

/**
 * 生成 CSS 响应 - 返回包含字体文件引用的 CSS 内容
 */
async function generateCSSResponse(
  family: string,
  subset: string,
  lang?: string | null,
): Promise<string> {
  try {
    // 将参数转换为小写以匹配OSS路径格式
    const lowercasefamily = family.toLowerCase();
    const lowercaseSubfamily = subset.toLowerCase();

    // 构建字体文件URL（优先使用 CDN 配置）
    const staticBaseRaw = APP_CONFIG.fontStaticUrl;
    if (!staticBaseRaw) {
      Logger.error(
        '缺少字体静态资源基础 URL。请在环境变量中设置 NEXT_PUBLIC_FONT_STATIC_URL 或 OSS_ENDPOINT。'
      );
      throw new Error('缺少字体静态资源基础 URL');
    }
    const staticBase = staticBaseRaw.replace(/\/+$/g, '');

    // 添加OSS_FONT_PREFIX前缀到字体名，然后在构建OSS路径时移除前缀
    const fontWithPrefix = `${OSS_CONFIG.fontPrefix}-${lowercasefamily}`;
    const normalizedFamily = getFontFamilyName(fontWithPrefix);
    const baseUrl = `${staticBase}/${OSS_CONFIG.folder}/${normalizedFamily}/${lowercaseSubfamily}/${OSS_CONFIG.subFolderWeb}`;
    let cssUrl = `${baseUrl}/${OSS_CONFIG.cssFilename}`;

    // 如果指定了语言，使用对应的CSS文件
    if (lang === 'zh') {
      cssUrl = `${baseUrl}/zh_${OSS_CONFIG.cssFilename}`;
    }

    // 获取CSS文件内容，单次请求
    const response = await fetch(cssUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Windfonts-CSS-API/1.0',
        Accept: 'text/css,*/*',
        'Cache-Control': 'no-cache',
      },
      // 设置超时时间
      signal: AbortSignal.timeout(10000), // 10秒超时
    });

    if (!response.ok) {
      throw new Error(`字体未找到: ${normalizedFamily}/${subset} - HTTP ${response.status}`);
    }

    let cssContent = await response.text();

    // 检查响应内容是否是有效的CSS
    // 如果内容包含错误消息而不是CSS，则抛出错误
    if (!cssContent.includes('@font-face') && !cssContent.includes('font-family')) {
      throw new Error(`无效的 CSS 内容: ${cssContent.substring(0, 50)}...`);
    }

    // 将相对路径替换为绝对路径
    cssContent = cssContent.replace(/url\(["']?\.\//g, `url("${baseUrl}/`);

    // 为@font-face规则添加font-weight属性
    cssContent = addFontWeightToFontFace(cssContent, subset);

    return cssContent;
  } catch (error: any) {
    Logger.error('生成 CSS 响应时出错:', error);
    throw error;
  }
}
