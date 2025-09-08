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

import { NextRequest, NextResponse } from 'next/server';
import { TypefaceService } from '@/lib/services/typeface.service';
import { IResponseData, TypefaceInput } from '@/lib/types/typeface';
import Logger from '@/lib/logger';

// 强制动态渲染，因为此路由依赖于请求体和文件上传
export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest
): Promise<NextResponse<IResponseData<any>>> {
  try {
    const typefaceService = new TypefaceService();

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        {
          code: 400,
          message: '文件是必需的',
          status: 'fail',
        },
        { status: 200 }
      );
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const typefaceData: TypefaceInput = {
      id: '', // 将在service中生成
      name: formData.get('fontName') as string || '',
      fontFamily: formData.get('fontFamily') as string || '',
      fontSubfamily: formData.get('fontSubfamily') as string || '',
      version: formData.get('version') as string || '1.0.0',
      copyright: formData.get('copyright') as string || '',
      description: formData.get('description') as string || '',
      designer: formData.get('designer') as string || '',
      license: formData.get('license') as string || '',
      category: formData.get('classification') as string || '',
      tags: formData.get('tags') as string || '',
      languages: formData.get('language') as string || '',
      created_at: new Date(),
      updated_at: new Date(),
      fontFile: null, // 将通过files参数传递
    };

    // Prepare files object for service
    const files = {
      fontFile: [{ buffer, originalname: file.name }],
    };

    const data = await typefaceService.create(typefaceData, files);

    return NextResponse.json({
      code: 200,
      data,
      message: 'success',
    });
  } catch (error: any) {
    Logger.error('[API-fonts/create] 创建字体接口错误', error);
    return NextResponse.json(
      {
        code: 500,
        message: error.message || 'Internal server error',
        status: 'fail',
      },
      { status: 200 }
    );
  }
}
