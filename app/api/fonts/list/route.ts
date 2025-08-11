import { NextRequest, NextResponse } from 'next/server';
import { TypefaceService } from '@/lib/services/typeface.service';
import { IResponseDataList, IResponseData, ListTypefaceDto, Paging } from '@/lib/types/typeface';
import Logger from '@/lib/logger';

// 强制动态渲染，因为此路由依赖于请求体和数据库查询
export const dynamic = 'force-dynamic';

// POST method for paginated list with filters
export async function POST(
  request: NextRequest
): Promise<NextResponse<IResponseDataList<any>>> {
  try {
    const typefaceService = new TypefaceService();

    const body: ListTypefaceDto = await request.json();
    const result = await typefaceService.findAll(body);

    // Convert Paging instance to IPageData format
    const data = result instanceof Paging ? {
      total: result.total,
      page: result.page,
      pageTotal: result.pageTotal,
      dataList: result.dataList,
    } : {
      total: result.length,
      page: 1,
      pageTotal: 1,
      dataList: result,
    };

    return NextResponse.json({
      code: 200,
      data,
      message: 'success',
    });
  } catch (error: any) {
    Logger.error('Error in list API:', error);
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

// GET method for getting all fonts (replaces listAll functionality)
export async function GET(): Promise<NextResponse<IResponseData<any>>> {
  try {
    const typefaceService = new TypefaceService();

    const data = await typefaceService.findAllCss();

    return NextResponse.json({
      code: 200,
      data,
      message: 'success',
    });
  } catch (error: any) {
    Logger.error('Error in list all API:', error);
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
