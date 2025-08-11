import { NextResponse } from 'next/server';
import { TypefaceService } from '@/lib/services/typeface.service';
import { IResponseData } from '@/lib/types/typeface';
import Logger from '@/lib/logger';

// 启用静态生成和缓存
export const revalidate = 300; // 5分钟缓存

// GET method for getting all fonts data (not CSS)
export async function GET(): Promise<NextResponse<IResponseData<any>>> {
  try {
    const typefaceService = new TypefaceService();

    // 获取所有字体的完整数据
    const data = await typefaceService.findAll();

    return NextResponse.json({
      code: 200,
      data,
      message: 'success',
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error: any) {
    Logger.error('Error in all fonts API:', error);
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
