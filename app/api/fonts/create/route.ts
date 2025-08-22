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
