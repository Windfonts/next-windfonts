import { unstable_cache } from 'next/cache';
import FontsClientWrapper from '@/components/fonts/FontsClientWrapper';
import { TypefaceService } from '@/lib/services/typeface.service';
import { TypefaceOutput } from '@/lib/types/typeface';
import Logger from '@/lib/logger';

import { ENV_CONFIG } from '@/lib/config';

// 根据环境决定是否启用缓存
const { isDevelopment } = ENV_CONFIG;

// 在生产环境启用静态生成和缓存
export const revalidate = isDevelopment ? 0 : 300; // 开发模式不缓存，生产模式5分钟缓存

// 获取字体数据的核心函数
async function fetchFonts(): Promise<TypefaceOutput[]> {
  try {
    const typefaceService = new TypefaceService();
    // findAll() 不传参数时返回所有字体数组
    const result = await typefaceService.findAll();

    if (Array.isArray(result)) {
      // 将数据库返回的数据转换为TypefaceOutput格式
      return result.map(font => ({
        ...font,
        created_at: new Date(font.createdAt),
        updated_at: new Date(font.updatedAt),
        deleted_at: font.deletedAt ? new Date(font.deletedAt) : undefined,
      })) as TypefaceOutput[];
    }
    return [];
  } catch (error) {
    Logger.error('Failed to fetch fonts:', error);
    return [];
  }
}

// 条件性缓存：开发模式不使用缓存，生产模式使用缓存
const getCachedFonts = isDevelopment
  ? fetchFonts // 开发模式直接调用函数，不缓存
  : unstable_cache(
    fetchFonts,
    ['fonts-list'], // 缓存键
    {
      revalidate: 300, // 5分钟缓存
      tags: ['fonts', 'typefaces'], // 缓存标签，用于按需重新验证
    }
  );

export default async function Fonts() {
  // 使用缓存的字体数据
  const fonts = await getCachedFonts();

  return <FontsClientWrapper initialFonts={fonts} />;
}
