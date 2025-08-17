import { NextRequest, NextResponse } from 'next/server';
import { APP_CONFIG, OSS_CONFIG } from '@/lib/config';
import { getFontFamilyName } from '@/utils/fontHelper';
import Logger from '@/lib/logger';

// 缓存策略：开发环境强制动态，生产环境启用缓存
export const dynamic = process.env.NODE_ENV === 'production' ? 'auto' : 'force-dynamic';
export const revalidate = process.env.NODE_ENV === 'production' ? 3600 : 0; // 生产环境1小时缓存

// 内存缓存配置
interface CacheEntry {
  content: string;
  timestamp: number;
  ttl: number;
}

const cssCache = new Map<string, CacheEntry>();
const CACHE_TTL = 30 * 60 * 1000; // 30分钟缓存
const MAX_CACHE_SIZE = 1000; // 最大缓存条目数

// 并发控制
const pendingRequests = new Map<string, Promise<string>>();

// 清理过期缓存
function cleanExpiredCache(): void {
  const now = Date.now();
  const entries = Array.from(cssCache.entries());

  // 清理过期条目
  for (const [key, entry] of entries) {
    if (now - entry.timestamp > entry.ttl) {
      cssCache.delete(key);
    }
  }

  // 如果缓存仍然过大，删除最旧的条目
  if (cssCache.size > MAX_CACHE_SIZE) {
    const sortedEntries = entries
      .filter(([key]) => cssCache.has(key)) // 确保条目仍然存在
      .sort(([, a], [, b]) => a.timestamp - b.timestamp);

    const toDelete = sortedEntries.slice(0, cssCache.size - MAX_CACHE_SIZE);
    for (const [key] of toDelete) {
      cssCache.delete(key);
    }
  }
}

// 带缓存的CSS生成函数
async function generateCSSResponseWithCache(
  family: string,
  subset: string,
  lang?: string | null,
): Promise<string> {
  // 生成缓存键
  const cacheKey = `${family}:${subset}:${lang || 'default'}`;

  // 检查缓存
  const cached = cssCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < cached.ttl) {
    return cached.content;
  }

  // 检查是否有正在进行的请求
  const pending = pendingRequests.get(cacheKey);
  if (pending) {
    return pending;
  }

  // 创建新的请求
  const requestPromise = generateCSSResponseOriginal(family, subset, lang)
    .then((content) => {
      // 缓存结果
      cssCache.set(cacheKey, {
        content,
        timestamp: Date.now(),
        ttl: CACHE_TTL,
      });
      return content;
    })
    .finally(() => {
      // 清理pending请求
      pendingRequests.delete(cacheKey);
    });

  // 存储pending请求
  pendingRequests.set(cacheKey, requestPromise);

  return requestPromise;
}

// 定期清理缓存（每10分钟）
setInterval(cleanExpiredCache, 10 * 60 * 1000);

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
          const css = await generateCSSResponseWithCache(name, subsetOverride, effectiveLang);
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
            const css = await generateCSSResponseWithCache(name, sub, effectiveLang);
            cssParts.push(css);
          } catch (e) {
            const errorMsg = e instanceof Error ? e.message : '未知错误';
            failedFonts.push(`${name}/${sub} (w=${w}): ${errorMsg}`);
          }
        }
        // 若未提供任何有效权重，回退到 Regular
        if (weights.length === 0) {
          try {
            const css = await generateCSSResponseWithCache(name, 'Regular', effectiveLang);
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

    // 返回合并的 CSS
    const cacheControl = process.env.NODE_ENV === 'production'
      ? 'public, max-age=3600, s-maxage=7200' // 生产环境：1小时浏览器缓存，2小时CDN缓存
      : 'no-cache, no-store, must-revalidate'; // 开发环境：禁用缓存

    return new NextResponse(cssBundle, {
      status: 200,
      headers: {
        'Content-Type': 'text/css; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': cacheControl,
        Vary: 'Accept-Encoding, Accept',
        'X-Cache-Status': cssCache.size > 0 ? 'HIT' : 'MISS',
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
      100: 'thin',
      200: 'extralight',
      300: 'light',
      400: 'regular',
      500: 'medium',
      600: 'semibold',
      700: 'bold',
      800: 'extrabold',
      900: 'black',
    };

    // 获取基础权重名称
    return (weightMap as any)[weight] || 'regular';
  }

  // 字符串权重名称的标准化映射（支持大小写不敏感）
  const stringWeightMap: Record<string, string> = {
    thin: 'thin',
    extralight: 'extralight',
    light: 'light',
    regular: 'regular',
    medium: 'medium',
    semibold: 'semibold',
    bold: 'bold',
    extrabold: 'extrabold',
    black: 'black',
  };

  // 将输入转换为小写进行匹配
  const normalizedWeight = weight.toLowerCase();
  return stringWeightMap[normalizedWeight] || weight;
}

/**
 * 生成 CSS 响应 - 返回包含字体文件引用的 CSS 内容
 */
async function generateCSSResponseOriginal(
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

    return cssContent;
  } catch (error: any) {
    Logger.error('生成 CSS 响应时出错:', error);
    throw error;
  }
}
