import { NextRequest, NextResponse } from 'next/server';
import { TypefaceService } from '@/lib/services/typeface.service';
import { IResponseData } from '@/lib/types/typeface';
import Logger from '@/lib/logger';

// 强制动态渲染，因为此路由依赖于动态路径参数和数据库查询
export const dynamic = 'force-dynamic';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET method: Get font detail by ID (original detail functionality)
export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<IResponseData<any>>> {
  try {
    const typefaceService = new TypefaceService();

    const data = await typefaceService.findOne(params.id);

    if (!data) {
      return NextResponse.json(
        {
          code: 404,
          message: '字体未找到',
          status: 'fail',
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      code: 200,
      data,
      message: 'success',
    });
  } catch (error: any) {
    Logger.error('[API-fonts/detail] 获取字体详情接口错误', error);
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

// POST method: Get font detail by name (merged from detail_by_name functionality)
export async function POST(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<IResponseData<any>>> {
  try {
    const typefaceService = new TypefaceService();

    // Check if fontFamily is provided in URL params (for GET-style requests)
    if (params.id && params.id !== 'name') {
      // URL decode the fontfamily parameter
      const decodedFontFamily = decodeURIComponent(params.id);
      const data = await typefaceService.findFontName(decodedFontFamily);

      return NextResponse.json({
        code: 200,
        data,
        message: 'success',
      });
    }

    // Otherwise, get fontFamily from request body (for POST requests)
    const { fontFamily } = await request.json();

    if (!fontFamily) {
      return NextResponse.json(
        {
          code: 400,
          message: '字体族参数是必需的',
          status: 'fail',
        },
        { status: 200 }
      );
    }

    const data = await typefaceService.findFontName(fontFamily);

    return NextResponse.json({
      code: 200,
      data,
      message: 'success',
    });
  } catch (error: any) {
    Logger.error('[API-fonts/detail] 根据名称获取字体详情接口错误', error);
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
