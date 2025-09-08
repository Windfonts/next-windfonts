/*
 * Next WindFonts - 现代化字体管理和展示平台
 * Copyright (C) 2025 WindFonts Project
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { and, desc, eq, like, sql } from 'drizzle-orm';
import { join } from 'path';
import { mkdir, rm } from 'fs/promises';
import { existsSync } from 'fs';
import { randomUUID } from 'crypto';
import { revalidateTag } from 'next/cache';
import { ENV_CONFIG, OSS_CONFIG } from '@/lib/config';
import { TypefaceInput, ListTypefaceDto, Paging } from '@/lib/types/typeface';
import Logger from '@/lib/logger';
import { db } from '@/lib/database';
import { typefaces } from '@/lib/database/schema';
import { ConcurrentUploader } from '@/lib/utils/concurrent-uploader';

// 使用 require 方式引入 CommonJS 包
const jsonfile = require('jsonfile');
const AdmZip = require('adm-zip');
const AliOss = require('ali-oss');
const { fontSplit } = require('wf-cn-font-split');

// 字体分割报告接口
interface Report {
  data: any;
  message?: {
    windows?: Record<string, Record<string, string>>;
    macintosh?: Record<string, Record<string, string>>;
  };
}

// 字体分割选项接口
interface TransformOptions {
  outputDir: string;
  fontFileBuffer: any;
  requestBody: Omit<TypefaceInput, 'fontFile'>;
}

// 将字体文件进行拆分，并生成css和html报告
export async function transformAndSplit(options: TransformOptions) {
  const { requestBody, outputDir, fontFileBuffer } = options;

  try {
    // 字体的使用名称，显示在webfont的名称上
    const fontUseKey = `${OSS_CONFIG.fontPrefix}-${requestBody.fontFamily}`;

    await fontSplit({
      FontPath: fontFileBuffer, // 部分 otf 文件会报错，最好使用 ttf 版本的字体
      destFold: outputDir,
      cssFileName: OSS_CONFIG.cssFilename,
      chunkSize: OSS_CONFIG.chunkSize,
      testHTML: false, // 输出一份 html 报告文件
      reporter: OSS_CONFIG.reportFilename, // 输出 json 格式报告
      // 自定义分包输出的文件名为 10 位短哈希，或者使用自增索引: '[index][ext]'
      renameOutputFont: '[index][ext]',
      maxAllowSubsetsCount: 800,
      css: {
        localFamily: fontUseKey,
        fontFamily: fontUseKey,
        fontStyle: requestBody.fontSubfamily,
        fontWeight: false,
      },
    });

    const { data: analysis, message }: Report = await jsonfile.readFile(
      `${outputDir}/reporter.json`,
    );

    const propsName = [
      'copyright',
      'description',
      'designer',
      'license',
    ] as const;
    const info = Object.fromEntries(
      propsName.map((key) => {
        const value =
          message?.windows?.[key]?.zh ||
          message?.windows?.[key]?.en ||
          message?.macintosh?.[key]?.en ||
          message?.macintosh?.[key]?.zh ||
          '';
        return [key, value];
      }),
    );

    // 字符串string类型长度只能255个字符
    // 建议修改为text类型，长度可以设置更大
    const metaInfo: Partial<TypefaceInput> = {
      ...requestBody,
      // 使用API传入的fontFamily和fontSubfamily，不使用字体文件解析的信息
      fontFamily: requestBody.fontFamily,
      fontSubfamily: requestBody.fontSubfamily,
      copyright: info.copyright || requestBody.copyright || '',
      description: info.description || requestBody.description || '',
      designer: info.designer || requestBody.designer || '',
      license: info.license || requestBody.license || '',
      tags: requestBody.tags || '其他',
    };

    return {
      analysis,
      metaInfo,
    };
  } catch (error: any) {
    throw new Error(`字体分割失败: ${error?.message || 'Unknown error'}`);
  }
}

// 带重试和超时的单个文件上传函数
async function uploadSingleFile(
  ossClient: any,
  fileName: string,
  buffer: Buffer,
  options: { retries?: number; timeout?: number } = {},
): Promise<any> {
  const { retries = 3, timeout = 60000 } = options;
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await Promise.race([
        ossClient.put(fileName, buffer),
        new Promise<never>((_, reject) => { setTimeout(() => reject(new Error('Upload timeout')), timeout); },),
      ]);
      return result;
    } catch (error: any) {
      lastError = error as Error;
      Logger.warn(
        `字体服务 - 上传尝试 ${attempt} 失败: ${error?.message || 'Unknown error'}`,
      );
      if (attempt < retries) {
        await new Promise((resolve) => { setTimeout(resolve, 1000 * attempt); });
      }
    }
  }

  throw new Error(
    `字体服务 - 上传失败，已重试 ${retries} 次: ${lastError?.message || 'Unknown error'}`,
  );
}

export class TypefaceService {
  private ossClient: any;
  private fontCache = new Map<string, { data: any; timestamp: number }>();
  private cacheExpiry = new Map<string, number>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5分钟缓存
  private readonly isDevelopment = ENV_CONFIG.isDevelopment;

  constructor() {
    this.initOSSClient();
  }

  private async initOSSClient() {
    try {
      this.ossClient = new AliOss({
        accessKeyId: OSS_CONFIG.accessKeyId,
        accessKeySecret: OSS_CONFIG.accessKeySecret,
        bucket: OSS_CONFIG.bucket,
        region: OSS_CONFIG.region,
        endpoint: OSS_CONFIG.endpoint,
      });
    } catch (error) {
      Logger.error('字体服务 - OSS客户端初始化失败:', error);
    }
  }

  // 缓存相关方法
  private getFromCache(key: string): any | null {
    // 开发模式下禁用缓存
    if (this.isDevelopment) {
      return null;
    }

    const cached = this.fontCache.get(key);
    const expiry = this.cacheExpiry.get(key);

    if (cached && expiry && Date.now() < expiry) {
      return cached.data;
    }

    // 清除过期缓存
    this.fontCache.delete(key);
    this.cacheExpiry.delete(key);
    return null;
  }

  private setCache(key: string, data: any): void {
    // 开发模式下禁用缓存
    if (this.isDevelopment) {
      return;
    }

    this.fontCache.set(key, { data, timestamp: Date.now() });
    this.cacheExpiry.set(key, Date.now() + this.CACHE_TTL);
  }

  private clearCache(key: string): void {
    this.fontCache.delete(key);
    this.cacheExpiry.delete(key);
  }

  private clearAllCache(): void {
    this.fontCache.clear();
    this.cacheExpiry.clear();
  }

  // Next.js 缓存失效方法
  private invalidateNextCache(): void {
    try {
      // 使缓存标签失效，触发重新获取数据
      revalidateTag('fonts');
      revalidateTag('typefaces');
    } catch (error) {
      // 在非 Next.js 环境中可能会失败，静默处理
      Logger.warn('Failed to invalidate Next.js cache:', error);
    }
  }

  async findAll(dto?: ListTypefaceDto) {
    try {
      if (!dto) {
        // GET 请求：返回所有字体
        const fonts = await db
          .select()
          .from(typefaces)
          .orderBy(desc(typefaces.createdAt));

        // 转换字段名以匹配前端期望的格式
        const transformedFonts = fonts.map(font => ({
          ...font,
          created_at: font.createdAt,
          updated_at: font.updatedAt,
        }));
        return transformedFonts;
      }

      // POST 请求：分页查询
      const { pageData, keyword, tags, category, languages } = dto;
      const { page = 1, size = 10 } = pageData;
      const offset = (page - 1) * size;

      const conditions = [];

      if (keyword) {
        conditions.push(like(typefaces.name, `%${keyword}%`));
      }

      if (tags) {
        conditions.push(like(typefaces.tags, `%${tags}%`));
      }

      if (category) {
        conditions.push(eq(typefaces.category, category));
      }

      if (languages) {
        conditions.push(like(typefaces.languages, `%${languages}%`));
      }

      // 构建查询条件
      const whereCondition = conditions.length > 0 ? and(...conditions) : undefined;

      // 查询数据
      const baseQuery = db.select().from(typefaces);
      const query = whereCondition ? baseQuery.where(whereCondition) : baseQuery;

      const data = await query
        .orderBy(desc(typefaces.createdAt))
        .limit(size)
        .offset(offset);

      // 转换字段名以匹配前端期望的格式
      const transformedData = data.map(font => ({
        ...font,
        created_at: font.createdAt,
        updated_at: font.updatedAt,
      }));

      // 获取符合条件的总数
      const countBaseQuery = db.select({ count: sql<number>`count(*)` }).from(typefaces);
      const countQuery = whereCondition ? countBaseQuery.where(whereCondition) : countBaseQuery;
      const [{ count }] = await countQuery;

      return new Paging(transformedData, Number(count), page, size);
    } catch (error) {
      Logger.error('字体服务 - 加载字体数据错误:', error);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const cacheKey = `font_${id}`;
      const cached = this.getFromCache(cacheKey);
      if (cached) return cached;

      const [font] = await db
        .select()
        .from(typefaces)
        .where(eq(typefaces.id, id))
        .limit(1);

      if (font) {
        // 转换字段名以匹配前端期望的格式
        const transformedFont = {
          ...font,
          created_at: font.createdAt,
          updated_at: font.updatedAt,
        };
        this.setCache(cacheKey, transformedFont);
        return transformedFont;
      }
      return null;
    } catch (error) {
      Logger.error('加载单个字体错误', error);
      throw error;
    }
  }

  async findFontName(fontFamily: string) {
    try {
      const cacheKey = `font_name_${fontFamily}`;
      const cached = this.getFromCache(cacheKey);
      if (cached) return cached;
      const [font] = await db
        .select()
        .from(typefaces)
        .where(eq(typefaces.fontFamily, fontFamily))
        .limit(1);

      if (font) {
        // 转换字段名以匹配前端期望的格式
        const transformedFont = {
          ...font,
          created_at: font.createdAt,
          updated_at: font.updatedAt,
        };
        this.setCache(cacheKey, transformedFont);
        return transformedFont;
      }
      return null;
    } catch (error) {
      Logger.error('字体服务 - 根据名称获取字体失败:', error);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const [font] = await db
        .select()
        .from(typefaces)
        .where(eq(typefaces.id, id))
        .limit(1);

      if (!font) {
        throw new Error('Font not found');
      }

      // 硬删除 - 真正删除记录
      await db
        .delete(typefaces)
        .where(eq(typefaces.id, id));

      // 清除缓存
      this.clearCache(`font_${id}`);
      this.clearCache(`font_name_${font.fontFamily}`);

      // 使 Next.js 缓存失效
      this.invalidateNextCache();

      return { success: true, message: 'Font deleted successfully' };
    } catch (error) {
      Logger.error('Failed to delete font', error);
      throw error;
    }
  }

  async update(id: string, updateData: Partial<TypefaceInput>) {
    try {
      const [font] = await db
        .select()
        .from(typefaces)
        .where(eq(typefaces.id, id))
        .limit(1);

      if (!font) {
        throw new Error('Font not found');
      }

      // 转换 fontSubfamily 为数组格式
      const processedUpdateData = {
        ...updateData,
        fontSubfamily: updateData.fontSubfamily
          ? (Array.isArray(updateData.fontSubfamily)
            ? updateData.fontSubfamily
            : [updateData.fontSubfamily])
          : undefined,
        updatedAt: new Date().toISOString(),
      };

      const [updatedFont] = await db
        .update(typefaces)
        .set(processedUpdateData)
        .where(eq(typefaces.id, id))
        .returning();

      // 清除相关缓存
      this.clearCache(`font_${id}`);
      this.clearCache(`font_name_${font.fontFamily}`);
      if (updateData.fontFamily && updateData.fontFamily !== font.fontFamily) {
        this.clearCache(`font_name_${updateData.fontFamily}`);
      }

      // 使 Next.js 缓存失效
      this.invalidateNextCache();

      return updatedFont;
    } catch (error) {
      Logger.error('字体服务 - 更新字体失败:', error);
      throw error;
    }
  }

  async autoUpdate(id: string) {
    // 使用事务确保数据一致性
    return db.transaction(async (tx) => {
      try {
        const [font] = await tx
          .select()
          .from(typefaces)
          .where(eq(typefaces.id, id))
          .limit(1);

        if (!font) {
          throw new Error('Font not found');
        }

        // 获取所有fontSubfamily变体
        const fontSubfamilies = Array.isArray(font.fontSubfamily)
          ? font.fontSubfamily
          : [font.fontSubfamily || 'regular'];

        const processedVariants = [];
        let finalMetaInfo = null;
        console.log(fontSubfamilies);
        // 遍历每个fontSubfamily变体
        for (const subfamily of fontSubfamilies) {
          try {
            // 从OSS获取对应变体的字体文件
            const ossFilePath = `${OSS_CONFIG.folder}/${font.fontFamily}/${subfamily}/${font.fontFamily}-${subfamily}.ttf`;
            const fontBuffer = await this.ossClient.get(ossFilePath);

            if (!fontBuffer || !fontBuffer.content) {
              Logger.warn(`[字体服务-autoUpdate] OSS文件不存在 - 字体变体: ${subfamily}, 路径: ${ossFilePath}`);
              // eslint-disable-next-line no-continue
              continue;
            }

            // 为每个变体创建对应的输出目录
            const fontPackageDir = join(process.cwd(), 'font-packages', font.fontFamily, subfamily);
            await mkdir(fontPackageDir, { recursive: true });

            // 为当前变体准备requestBody
            const requestBody: Omit<TypefaceInput, 'fontFile'> = {
              id: font.id,
              name: font.name || '',
              fontFamily: font.fontFamily,
              fontSubfamily: subfamily,
              version: font.version,
              category: font.category || '',
              tags: font.tags || '',
              languages: font.languages || '',
              description: font.description || '',
              copyright: font.copyright || '',
              designer: font.designer || '',
              license: font.license || '',
              created_at: new Date(font.createdAt),
              updated_at: new Date(font.updatedAt),
            };

            // 对当前变体进行字体分割和分析
            const { metaInfo } = await transformAndSplit({
              outputDir: fontPackageDir,
              fontFileBuffer: fontBuffer.content,
              requestBody,
            });

            // 获取许可证文件
            let licenseFileBuffer: Buffer | undefined;
            let licenseFileName: string | undefined;

            try {
              const licenseExtensions = ['txt', 'md', 'pdf', 'rtf'];
              const licenseNames = ['LICENSE', 'LICENCE', 'OFL', 'SIL'];

              for (const name of licenseNames) {
                for (const ext of licenseExtensions) {
                  const licenseFilePath = `${OSS_CONFIG.folder}/${font.fontFamily}/${subfamily}/${name}.${ext}`;
                  try {
                    const licenseFile = await this.ossClient.get(licenseFilePath);
                    if (licenseFile && licenseFile.content) {
                      licenseFileBuffer = licenseFile.content;
                      licenseFileName = `${name}.${ext}`;
                      break;
                    }
                  } catch {
                    // 继续尝试下一个文件
                  }
                }
                if (licenseFileBuffer) break;
              }
            } catch (licenseError) {
              Logger.warn(`[字体服务-autoUpdate] 获取许可证文件失败 - 字体变体: ${subfamily}`, licenseError);
            }

            // 上传处理后的文件到 OSS
            try {
              await this.uploadToOSS({
                outputDir: fontPackageDir,
                fontFamily: font.fontFamily,
                fontSubfamily: subfamily,
                fontFileBuffer: fontBuffer.content,
                licenseFileBuffer,
                licenseFileName,
              });
              Logger.info(`[字体服务-autoUpdate] OSS上传成功 - 字体变体: ${subfamily}`);
            } catch (uploadError) {
              Logger.error(`[字体服务-autoUpdate] OSS上传失败 - 字体变体: ${subfamily}`, uploadError);
              // 继续处理，不因为上传失败而中断整个流程
            }

            processedVariants.push(subfamily);

            // 保存第一个成功处理的变体的metaInfo作为最终更新信息
            if (!finalMetaInfo) {
              finalMetaInfo = metaInfo;
            }

            Logger.info(`[字体服务-autoUpdate] 字体变体处理成功: ${subfamily}`);

            // 清理临时文件目录
            try {
              await rm(fontPackageDir, { recursive: true, force: true });
              Logger.info(`[字体服务-autoUpdate] 临时目录清理成功: ${fontPackageDir}`);
            } catch (cleanupError) {
              Logger.warn(`[字体服务-autoUpdate] 临时目录清理失败: ${fontPackageDir}`, cleanupError);
            }
          } catch (variantError) {
            Logger.error(`[字体服务-autoUpdate] 字体变体处理失败: ${subfamily}`, variantError);
            // 继续处理下一个变体，不中断整个流程
          }
        }

        if (processedVariants.length === 0) {
          throw new Error('No font variants were successfully processed');
        }

        // 在事务中更新数据库，使用最终的metaInfo
        const updateData: Partial<typeof typefaces.$inferInsert> = {
          name: finalMetaInfo?.name || font.name,
          fontFamily: finalMetaInfo?.fontFamily || font.fontFamily,
          fontSubfamily: fontSubfamilies, // 保持完整的变体数组
          version: finalMetaInfo?.version || font.version,
          category: finalMetaInfo?.category || font.category,
          tags: finalMetaInfo?.tags || font.tags,
          languages: finalMetaInfo?.languages || font.languages,
          description: finalMetaInfo?.description || font.description,
          copyright: finalMetaInfo?.copyright || font.copyright || '',
          designer: finalMetaInfo?.designer || font.designer || '',
          license: finalMetaInfo?.license || font.license || '',
          updatedAt: new Date().toISOString(),
        };

        await tx
          .update(typefaces)
          .set(updateData)
          .where(eq(typefaces.id, id));

        // 清除缓存
        this.clearCache(`font_${id}`);
        this.clearCache(`font_name_${font.fontFamily}`);

        return {
          success: true,
          processedVariants,
          totalVariants: fontSubfamilies.length,
          metaInfo: finalMetaInfo,
        };
      } catch (error) {
        Logger.error(`[字体服务-autoUpdate] 自动更新失败 - 字体ID: ${id}`, error);
        throw error;
      }
    });
  }

  async create(
    body:TypefaceInput,
    files: {
      fontFile: any[];
      licenseFile?: any[];
    },
  ) {
    let fontPackageDir: string | null = null;

    // 使用事务确保数据一致性
    return db.transaction(async (tx) => {
      try {
        const fontFile = files.fontFile?.[0];
        const licenseFile = files.licenseFile?.[0];

        if (!fontFile) {
          throw new Error('Font file is required');
        }

        const fontFileBuffer = fontFile.buffer;
        const licenseFileBuffer = licenseFile
          ? licenseFile.buffer
          : undefined;
        const licenseFileName = licenseFile?.name;

        const requestBody: Omit<TypefaceInput, 'fontFile'> = {
          id: this.generateId(),
          fontFamily: body.fontFamily,
          name: body.name,
          version: body.version,
          category: body.category,
          tags: body.tags,
          languages: body.languages,
          description: body.description,
          copyright: body.copyright,
          designer: body.designer,
          license: body.license,
          fontSubfamily: body.fontSubfamily,
          created_at: new Date(),
          updated_at: new Date(),
        };

        // 使用 API 传入的 fontFamily 和 fontSubfamily 创建目录
        const { fontSubfamily } = body;
        const { fontFamily } = body;

        fontPackageDir = join(process.cwd(), 'font-packages', fontFamily!, fontSubfamily);
        await mkdir(fontPackageDir, { recursive: true });

        // 字体分割，直接输出到正确的目录
        const { metaInfo } = await transformAndSplit({
          outputDir: fontPackageDir,
          fontFileBuffer,
          requestBody,
        });

        // 检查字体是否已存在
        const existingFont = await tx
          .select()
          .from(typefaces)
          .where(eq(typefaces.fontFamily, body.fontFamily!))
          .limit(1);

        let result;

        if (existingFont.length > 0) {
          // 字体已存在，检查 fontSubfamily
          const currentFont = existingFont[0];
          const currentSubfamilies = currentFont.fontSubfamily;
          const newSubfamily = body.fontSubfamily;

          // 检查是否已包含当前 subfontfamily
          let updatedSubfamilies;
          if (currentSubfamilies.includes(newSubfamily)) {
            // 已包含，保持原数组（覆盖逻辑）
            updatedSubfamilies = currentSubfamilies;
          } else {
            // 不包含，添加到数组
            updatedSubfamilies = [...currentSubfamilies, newSubfamily];
          }

          // 更新现有记录
          const updateData = {
            name: body.name || metaInfo.name,
            fontSubfamily: updatedSubfamilies,
            version: body.version || metaInfo.version || currentFont.version || '1.0.0',
            category: body.category || metaInfo.category || currentFont.category,
            tags: body.tags || metaInfo.tags || currentFont.tags,
            languages: body.languages || metaInfo.languages || currentFont.languages,
            description: body.description || metaInfo.description || currentFont.description,
            copyright: metaInfo.copyright || currentFont.copyright,
            designer: metaInfo.designer || currentFont.designer,
            license: metaInfo.license || currentFont.license,
            updatedAt: new Date().toISOString(),
          };

          [result] = await tx
            .update(typefaces)
            .set(updateData)
            .where(eq(typefaces.id, currentFont.id))
            .returning();
        } else {
          // 字体不存在，创建新记录
          const insertData: typeof typefaces.$inferInsert = {
            id: this.generateId(),
            name: body.name || metaInfo.name,
            fontFamily: body.fontFamily!,
            fontSubfamily: [body.fontSubfamily],
            version: body.version || metaInfo.version || '1.0.0',
            category: body.category || metaInfo.category,
            tags: body.tags || metaInfo.tags,
            languages: body.languages || metaInfo.languages,
            description: body.description || metaInfo.description,
            copyright: metaInfo.copyright,
            designer: metaInfo.designer,
            license: metaInfo.license,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          [result] = await tx
            .insert(typefaces)
            .values(insertData)
            .returning();
        }

        // 上传到OSS（如果失败会触发事务回滚）
        await this.uploadToOSS({
          outputDir: fontPackageDir,
          fontFamily: body.fontFamily,
          fontSubfamily: body.fontSubfamily,
          fontFileBuffer,
          licenseFileBuffer,
          licenseFileName,
        });

        // 清理临时文件目录
        if (fontPackageDir) {
          try {
            await rm(fontPackageDir, { recursive: true, force: true });
            Logger.info(`[字体服务-create] 临时目录清理成功: ${fontPackageDir}`);
          } catch (cleanupError) {
            Logger.warn(`[字体服务-create] 临时目录清理失败: ${fontPackageDir}`, cleanupError);
          }
        }

        // 清除缓存并使 Next.js 缓存失效
        this.clearAllCache();
        this.invalidateNextCache();

        return result;
      } catch (error) {
        Logger.error('[字体服务-create] 创建字体失败', error);
        throw error;
      }
    });
  }

  private async uploadToOSS(options: {
    outputDir: string;
    fontFamily: string;
    fontSubfamily: string;
    fontFileBuffer: Buffer;
    licenseFileBuffer?: Buffer;
    licenseFileName?: string;
  }) {
    const {
      outputDir,
      fontFamily,
      fontSubfamily,
      fontFileBuffer,
      licenseFileBuffer,
      licenseFileName,
    } = options;

    try {
      if (!this.ossClient) {
        await this.initOSSClient();
      }

      const ossUploadFolder = `${OSS_CONFIG.folder}/${fontFamily}/${fontSubfamily}`;

      // 创建并发上传控制器，限制并发数为 15
      const uploader = new ConcurrentUploader(15);
      const uploadTasks: Promise<void>[] = [];

      // 上传原始字体文件
      uploadTasks.push(
        uploader.add(
          () => uploadSingleFile(
            this.ossClient,
            `${ossUploadFolder}/${fontFamily}-${fontSubfamily}.ttf`,
            fontFileBuffer,
            { retries: 3, timeout: 120000 } // 增加超时时间
          ),
          `${fontFamily}-${fontSubfamily}.ttf`
        )
      );

      // 上传许可证文件
      if (licenseFileBuffer && licenseFileName) {
        uploadTasks.push(
          uploader.add(
            () => uploadSingleFile(
              this.ossClient,
              `${ossUploadFolder}/${licenseFileName}`,
              licenseFileBuffer,
              { retries: 3, timeout: 60000 }
            ),
            licenseFileName
          )
        );
      }

      // 处理分割后的文件
      // fontSplit 直接在 outputDir 下创建分割文件，不需要额外的子目录路径

      if (existsSync(outputDir)) {
        const zip = new AdmZip();
        zip.addLocalFolder(outputDir);
        const zipBuffer = zip.toBuffer();

        // 上传压缩包
        uploadTasks.push(
          uploader.add(
            () => uploadSingleFile(
              this.ossClient,
              `${ossUploadFolder}/${OSS_CONFIG.subFolderWeb}.zip`,
              zipBuffer,
              { retries: 3, timeout: 180000 } // 压缩包较大，增加超时时间
            ),
            `${OSS_CONFIG.subFolderWeb}.zip`
          )
        );

        // 并发上传单个分割文件
        const extractedZip = new AdmZip(zipBuffer);
        const entries = extractedZip.getEntries();

        Logger.info(`准备上传 ${entries.length} 个分割文件`);
        for (const entry of entries) {
          if (!entry.isDirectory) {
            uploadTasks.push(
              uploader.add(
                () => uploadSingleFile(
                  this.ossClient,
                  `${ossUploadFolder}/${OSS_CONFIG.subFolderWeb}/${entry.entryName}`,
                  entry.getData(),
                  { retries: 2, timeout: 30000 } // 小文件使用较短超时
                ),
                entry.entryName
              )
            );
          }
        }
      }

      // 等待所有上传任务完成
      await Promise.all(uploadTasks);
      const results = await uploader.waitForCompletion();

      // 统计上传结果
      const progress = uploader.getProgress();
      const failedFiles = results.filter(r => !r.success);
      Logger.info(
        `字体文件上传完成 ${fontFamily}-${fontSubfamily}: ` +
        `成功 ${progress.completed}/${progress.total}, 失败 ${progress.failed}`
      );

      if (failedFiles.length > 0) {
        Logger.warn(`[字体服务-uploadToOSS] 部分文件上传失败 - 字体: ${fontFamily}-${fontSubfamily}`, failedFiles.map(f => `${f.fileName}: ${f.error}`));
        // 如果关键文件上传失败，抛出错误
        const criticalFiles = [`${fontFamily}-${fontSubfamily}.ttf`, `${OSS_CONFIG.subFolderWeb}.zip`];
        const failedCriticalFiles = failedFiles.filter(f =>
          criticalFiles.some(cf => f.fileName?.includes(cf))
        );

        if (failedCriticalFiles.length > 0) {
          throw new Error(`关键文件上传失败: ${failedCriticalFiles.map(f => f.fileName).join(', ')}`);
        }
      }
    } catch (error: any) {
      Logger.error(`[字体服务-uploadToOSS] OSS上传失败 - 字体: ${fontFamily}-${fontSubfamily}`, error);
      throw new Error(`OSS upload failed: ${error.message}`);
    }
  }

  // 批量操作方法
  async batchDelete(ids: string[]) {
    // 使用事务确保批量删除的原子性
    return db.transaction(async (tx) => {
      const results: Array<{ id: string; success: boolean; error?: string }> = [];
      const errors: Array<{ id: string; error: string }> = [];

      try {
        // 在事务中执行批量删除
        for (const id of ids) {
          try {
            await tx
              .delete(typefaces)
              .where(eq(typefaces.id, id));

            results.push({ id, success: true });
          } catch (error: any) {
            Logger.error(`字体服务 - 删除字体失败 ${id}`, error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            errors.push({ id, error: errorMessage });
            results.push({ id, success: false, error: errorMessage });
            // 如果有任何错误，抛出异常以回滚整个事务
            throw error;
          }
        }

        // 只有在所有删除操作成功后才清除缓存
        for (const id of ids) {
          this.clearCache(`font_${id}`);
        }

        // 使 Next.js 缓存失效
        this.invalidateNextCache();

        return {
          success: true,
          results,
          errors: undefined,
        };
      } catch (error) {
        Logger.error('字体服务 - 批量删除事务失败:', error);
        return {
          success: false,
          results,
          errors: errors.length > 0 ? errors : [{ error: 'Transaction failed' }],
        };
      }
    });
  }

  async batchUpdate(
    updates: Array<{ id: string; data: Partial<TypefaceInput> }>,
  ) {
    // 使用事务确保批量更新的原子性
    return db.transaction(async (tx) => {
      const results: Array<{ id: string; success: boolean; error?: string }> = [];
      const errors: Array<{ id: string; error: string }> = [];

      try {
        const updatedAt = new Date().toISOString();

        for (const update of updates) {
          try {
            const updateData: Partial<typeof typefaces.$inferInsert> = {
              name: update.data.name,
              fontFamily: update.data.fontFamily,
              fontSubfamily: update.data.fontSubfamily ?
                [update.data.fontSubfamily] : undefined,
              version: update.data.version,
              category: update.data.category,
              tags: update.data.tags,
              languages: update.data.languages,
              description: update.data.description,
              copyright: update.data.copyright,
              designer: update.data.designer,
              license: update.data.license,
              updatedAt,
            };

            await tx
              .update(typefaces)
              .set(updateData)
              .where(eq(typefaces.id, update.id));

            results.push({ id: update.id, success: true });
          } catch (error: any) {
            Logger.error(`字体服务 - 更新字体失败 ${update.id}`, error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            errors.push({ id: update.id, error: errorMessage });
            results.push({ id: update.id, success: false, error: errorMessage });
            // 如果有任何错误，抛出异常以回滚整个事务
            throw error;
          }
        }

        // 只有在所有更新操作成功后才清除缓存
        for (const update of updates) {
          this.clearCache(`font_${update.id}`);
        }

        // 使 Next.js 缓存失效
        this.invalidateNextCache();

        return {
          success: true,
          results,
          errors: undefined,
        };
      } catch (error) {
        Logger.error('[字体服务-batchUpdate] 批量更新事务失败', error);
        return {
          success: false,
          results,
          errors: errors.length > 0 ? errors : [{ error: 'Transaction failed' }],
        };
      }
    });
  }

  async getStatistics() {
    try {
      const [{ count: total }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(typefaces);

      const categories = await db
        .select({
          category: typefaces.category,
          count: sql<number>`count(*)`,
        })
        .from(typefaces)
        .groupBy(typefaces.category);

      return {
        total: Number(total),
        categories: categories.map((cat: any) => ({
          name: cat.category,
          count: Number(cat.count),
        })),
      };
    } catch (error) {
      Logger.error('字体服务 - 获取统计信息失败:', error);
      throw error;
    }
  }

  private generateId(): string {
    return randomUUID();
  }
}
