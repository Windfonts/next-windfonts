import { NextRequest, NextResponse } from 'next/server';
import { TypefaceService } from '@/lib/services/typeface.service';
import { IResponseData } from '@/lib/types/typeface';
import Logger from '@/lib/logger';

// 强制动态渲染，因为此路由依赖于请求体和数据库删除操作
export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest
): Promise<NextResponse<IResponseData>> {
  try {
    const typefaceService = new TypefaceService();

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        {
          code: 400,
          message: 'ID参数是必需的',
          status: 'fail',
        },
        { status: 200 }
      );
    }

    await typefaceService.remove(id);

    return NextResponse.json({
      code: 200,
      message: 'success',
    });
  } catch (error: any) {
    Logger.error('[API-fonts/delete] 删除字体接口错误', error);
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
