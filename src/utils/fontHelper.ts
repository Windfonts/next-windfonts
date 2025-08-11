import { APP_CONFIG, OSS_CONFIG } from '@/lib/config';
import { TypefaceOutput } from '@/types/typing';

/**
 * 获取字体报告链接
 *
 * @param info 字体输出信息
 * @returns 字体报告链接列表
 */
export function getFontReportUrl(info: TypefaceOutput) {
  const urlList = [];
  if (info.fontSubfamily instanceof Array) {
    // 优先使用静态资源域名，其次使用 OSS 端点
    const staticBase = (APP_CONFIG.fontStaticUrl || '').replace(/\/+$/, '');
    for (const sub of info.fontSubfamily) {
      const path = `${OSS_CONFIG.folder}/${info.fontFamily}/${sub}/${OSS_CONFIG.subFolderWeb}/${OSS_CONFIG.reportFilename}`;
      const url = staticBase ? `${staticBase}/${path}` : `/${path}`;
      urlList.push(url);
    }
  }
  return urlList;
}

export function getFontUseName(info?: TypefaceOutput) {
  return `wenfeng-${info?.fontFamily}`;
}

export function getFontFamilyName(name: string) {
  return name.replace(/wenfeng-/g, '');
}
export function getFontDownloadUrl(info: TypefaceOutput) {
  const base = (APP_CONFIG.baseUrl || '').replace(/\/+$/, '');
  const path = `/fonts/${getFontUseName(info)}`;
  return base ? `${base}${path}` : path;
}
