import { NextRequest, NextResponse } from 'next/server';
import { APP_CONFIG, OSS_CONFIG } from '@/lib/config';
import { getFontFamilyName } from '@/utils/fontHelper';
import Logger from '@/lib/logger';

// 强制动态渲染
export const dynamic = 'force-dynamic';

/**
 * Google Fonts 风格的 CSS API - 简化版本（不依赖数据库）
 * 支持格式：
 * /api/css?name=FontName:wght@400;700&subset={直接指定变体，优先级大于wght}&lang={是否需要纯中文字符，需要传zh}
 * /api/css?name=FontName1:wght@{100-900多权重以","或";"分隔}|FontName2:wght@700&subset={直接指定变体，优先级大于wght}&lang=zh
 * 注意：字体名称大小写严格匹配
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    const nameParam = searchParams.get('name');
    const lang = searchParams.get('lang');
    const subsetOverride = searchParams.get('subset'); // 直接指定具体的子族名，例如 "Regular"、"BoldItalic"
    const format = searchParams.get('format') || 'css'; // 默认直接返回 CSS，更适配 <link> / @import

    if (!nameParam) {
      if (format === 'css') {
        return new NextResponse('/* Missing required parameter: name */', {
          status: 200,
          headers: {
            'Content-Type': 'text/css; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-store',
          },
        });
      }
      return NextResponse.json(
        {
          error: 'Missing required parameter: name',
          message: '请使用 name 参数提供字体族名称',
          example: '/api/css?name=FontName:wght@400;700',
        },
        { status: 200 },
      );
    }

    const families = parseNameParam(nameParam);
    const cssParts: string[] = [];

    for (const { name, weights } of families) {
      if (subsetOverride) {
        // subset 覆盖权重大于 wght/ital，只输出该子族 CSS
        try {
          const css = await generateCSSResponse(name, subsetOverride, lang);
          cssParts.push(css);
        } catch (e) {
          Logger.warn(`Failed to generate CSS for ${name}/${subsetOverride}`, e as any);
        }
      } else {
        // 逐个权重处理，并根据权重推导子族；同时在 CSS 中重写 font-weight
        const seen = new Set<string>();
        for (const w of weights) {
          const sub = inferSubfamilyFromWeightStyle(w);
          const key = `${name}::${sub}::${w}`;
          if (seen.has(key)) {
            // skip duplicate
          } else {
            seen.add(key);
            try {
              const css = await generateCSSResponse(name, sub, lang, w);
              cssParts.push(css);
            } catch (e) {
              Logger.warn(`Failed to generate CSS for ${name}/${sub} (w=${w})`, e as any);
            }
          }
        }

        // 若未提供任何有效权重，回退到 Regular
        if (weights.length === 0) {
          try {
            const css = await generateCSSResponse(name, 'Regular', lang, '400');
            cssParts.push(css);
          } catch (e) {
            Logger.warn(`Failed to generate CSS for ${name}/Regular (fallback)`, e as any);
          }
        }
      }
    }

    // 全部失败时，至少返回注释，避免 500
    if (cssParts.length === 0) {
      if (format === 'css') {
        return new NextResponse('/* No CSS could be generated for specified fonts */', {
          status: 200,
          headers: {
            'Content-Type': 'text/css; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-store',
          },
        });
      }
      return NextResponse.json(
        { css: '/* No CSS could be generated for specified fonts */' },
        { status: 200 },
      );
    }

    const cssBundle = cssParts.join('\n\n');

    if (format === 'css') {
      return new NextResponse(cssBundle, {
        status: 200,
        headers: {
          'Content-Type': 'text/css; charset=utf-8',
          'Cache-Control': 'no-store',
          // 'Cache-Control': 'public, max-age=31536000, immutable',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    return NextResponse.json({ css: cssBundle }, { status: 200 });
  } catch (error: any) {
    Logger.error('Error in CSS API:', error);
    return NextResponse.json(
      {
        error: 'internal_error',
        message: error?.message || 'Internal server error',
      },
      { status: 200 },
    );
  }
}

/**
 * 解析 name 参数
 * 支持格式：
 * - FontName:wght@400;700
 * - FontName1:wght@400|FontName2:wght@700
 */
function parseNameParam(nameParam: string) {
  const families = nameParam.split('|');

  return families.map((family) => {
    const [name, styleSpec] = family.split(':');
    const fontName = name.replace(/\+/g, ' '); // 替换 + 为空格

    let weights = [] as string[]; // 不默认填充，交由上层兜底

    if (styleSpec) {
      // 支持 wght@ 和 ital@，分隔符支持","或";"
      const specs = styleSpec.split(';');

      for (const spec of specs) {
        if (spec.startsWith('wght@')) {
          weights = spec.substring(5).split(/[;,]+/);
        } else if (/^[0-9,;]+$/.test(spec)) {
          // 旧语法：直接的权重列表，如 "300,400,700" 或 "300;400;700"
          weights = spec.split(/[;,]+/);
        }
      }
    }

    return { name: fontName, weights };
  });
}

/**
 * 根据权重和样式推断子族名
 * 注意：返回的子族名称大小写严格按照OSS存储路径格式
 */
function inferSubfamilyFromWeightStyle(
  weight: string
): string {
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
  const weightName = (weightMap as any)[weight] || 'Regular';

  return weightName;
}

/**
 * 生成 CSS 响应 - 返回包含字体文件引用的 CSS 内容
 */
async function generateCSSResponse(
  fontFamily: string,
  subfamily: string,
  lang?: string | null,
  weightOverride?: string,
): Promise<string> {
  try {
    // 将参数转换为小写以匹配OSS路径格式
    const lowercaseFontFamily = fontFamily.toLowerCase();
    const lowercaseSubfamily = subfamily.toLowerCase();

    // 构建字体文件URL（优先使用 CDN 配置）
    const staticBaseRaw = APP_CONFIG.fontStaticUrl;
    if (!staticBaseRaw) {
      Logger.error(
        'Missing font static base URL. Please set NEXT_PUBLIC_FONT_STATIC_URL or OSS_ENDPOINT in your environment.'
      );
      throw new Error('Missing font static base URL');
    }
    const staticBase = staticBaseRaw.replace(/\/+$/g, '');

    const normalizedFamily = getFontFamilyName(lowercaseFontFamily);
    const baseUrl = `${staticBase}/${OSS_CONFIG.folder}/${normalizedFamily}/${lowercaseSubfamily}/${OSS_CONFIG.subFolderWeb}`;
    let cssUrl = `${baseUrl}/${OSS_CONFIG.cssFilename}`;

    // 如果指定了语言，使用对应的CSS文件
    if (lang === 'zh') {
      cssUrl = `${baseUrl}/zh_${OSS_CONFIG.cssFilename}`;
    }

    // 获取CSS文件内容
    const response = await fetch(cssUrl);
    if (!response.ok) {
      // 如果CSS文件不存在，返回一个基本的@font-face声明作为fallback
      Logger.warn(`CSS file not found at ${cssUrl}, generating fallback CSS`);
      const fontUseKey = `${OSS_CONFIG.fontPrefix}-${normalizedFamily}`;

      let fallback = `/* Fallback CSS for ${normalizedFamily} */\n@font-face {\n  font-family: '${fontUseKey}';\n  font-style: normal;\n  font-weight: 400;\n  font-display: swap;\n  /* Note: Font files not available at ${cssUrl} */\n}`;
      if (weightOverride && /^\d{3}$/.test(weightOverride)) {
        fallback = fallback.replace(/(font-weight:\s*)\d{3}/g, `$1${weightOverride}`);
      }
      return fallback;
    }

    let cssContent = await response.text();

    // 将相对路径替换为绝对路径
    cssContent = cssContent.replace(/url\(["']?\.\/([^"')]+)["']?\)/g, `url("${baseUrl}/$1")`);

    // 对多权重情况下的 CSS，重写 font-weight 属性
    if (weightOverride && /^\d{3}$/.test(weightOverride)) {
      cssContent = cssContent.replace(/(font-weight:\s*)\d{3}/g, `$1${weightOverride}`);
    }

    return cssContent;
  } catch (error: any) {
    Logger.error('Error generating CSS response:', error);
    throw error;
  }
}
