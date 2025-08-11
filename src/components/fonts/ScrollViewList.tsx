'use client';

import { Button, Input, Loader } from '@mantine/core';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { omitBy } from 'lodash-es';
import SizeSlider from './SizeSlider';
import { TypefaceOutput } from '@/types/typing';
import { requestPost } from '@/utils/request';
import ItemFont from './ItemFont';
import { useFontSetting } from '@/hooks/useFontSetting';
import Empty from '@/components/Empty';

interface FontData {
  page: number;
  pageTotal: number;
  total: number;
  dataList: TypefaceOutput[];
}

export default function ScrollViewList() {
  const searchParams = useSearchParams();
  const tags = searchParams.get('tag');
  const keyword = searchParams.get('keyword');
  const { fontSize, txt, setTxt, setSize } = useFontSetting();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [dataSource, setDataSource] = useState<FontData>({
    page: 1,
    pageTotal: 0,
    total: 1,
    dataList: [],
  });

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const loadMoreData = async () => {
    if (loading) {
      return;
    }
    const page = dataSource.page + 1;
    try {
      const body = await requestPost(
        '/api/fonts/list',
        omitBy({ keyword, tags, pageData: { page, size: 5 } }, (val) => !val)
      );
      setDataSource({
        ...body.data,
        dataList: dataSource.dataList.concat(body.data.dataList),
      });
    } finally {
      setLoading(false);
    }
  };
  const request = async () => {
    setLoading(true);
    try {
      const body = await requestPost(
        '/api/fonts/list',
        omitBy({ keyword, tags, pageData: { page: 1, size: 5 } }, (val) => !val)
      );
      setDataSource(body.data);

      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 当搜索参数改变时，重置为初始加载状态
    setIsInitialLoad(true);
    request();
  }, [tags, keyword]);

  return (
    <section className="mx-auto mt-8 max-w-5xl" ref={scrollContainerRef}>
      <div className="mb-5 flex items-center justify-between">
        <Input
          variant="unstyled"
          size="sm"
          placeholder="输入文字，即时预览"
          autoComplete="off"
          onChange={(e) => setTxt(e.target.value)}
          rightSection={<div className="font-semibold text-black">预览</div>}
          classNames={{
            wrapper: 'border-b  border-solid border-black-200 w-[18.75rem] ',
            input: 'focus:border-transparent focus:ring-0',
          }}
        />
        <div className="flex w-48 items-center">
          <SizeSlider size={fontSize} setFontSize={setSize} />
        </div>
      </div>
      <InfiniteScroll
        scrollThreshold={0.9}
        next={loadMoreData}
        hasMore={dataSource?.dataList.length < dataSource?.total}
        endMessage={
          dataSource.total > 5 ? (
            <div className="mt-10 w-full py-4 text-center text-sm text-zinc-700">已经到底了</div>
          ) : (
            ''
          )
        }
        dataLength={dataSource?.dataList?.length} // This is important field to render the next data
        loader={
          <div className="flex min-h-72 items-center justify-center">
            <Loader />
          </div>
        }
      >
        {dataSource.total > 0 ? (
          dataSource?.dataList?.map((item) => (
            <ItemFont key={item.id} info={item} txt={txt} style={{ fontSize }} />
          ))
        ) : (
          <Empty />
        )}
      </InfiniteScroll>
      {dataSource?.dataList.length < dataSource?.total && !loading && (
        <div className="my-10 flex items-center justify-center">
          <Button variant="outline" onClick={loadMoreData}>
            加载更多
          </Button>
        </div>
      )}
    </section>
  );
}
