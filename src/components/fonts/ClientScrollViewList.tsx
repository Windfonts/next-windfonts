'use client';

import { useState, useRef } from 'react';
import { Input } from '@mantine/core';
import InfiniteScroll from 'react-infinite-scroll-component';
import SizeSlider from './SizeSlider';
import Empty from '@/components/Empty';
import ItemFont from '@/components/fonts/ItemFont';
import { useFontSetting } from '@/hooks/useFontSetting';
import { TypefaceOutput } from '@/lib/types/typeface';

interface ClientScrollViewListProps {
  fonts: TypefaceOutput[];
  hasMore: boolean;
  onLoadMore: () => void;
  total: number;
  onSaveState: () => void;
}

export default function ClientScrollViewList({
  fonts,
  hasMore,
  onLoadMore,
  total,
  onSaveState,
}: ClientScrollViewListProps) {
  const { fontSize, setSize } = useFontSetting();
  const [txt, setTxt] = useState('文风字体');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  return (
    <section className="mx-auto mt-8 max-w-5xl" ref={scrollContainerRef}>
      <div className="mb-5 flex items-center justify-between">
        <Input
          variant="unstyled"
          size="sm"
          placeholder="输入文字，即时预览"
          autoComplete="off"
          value={txt}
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

      {/* 统计信息 */}
      <div className="mb-4 text-sm text-gray-600">
        共找到 {total} 个字体，已显示 {fonts.length} 个
      </div>

      {/* 字体列表 */}
      {fonts.length === 0 ? (
        <Empty>暂无字体数据</Empty>
      ) : (
        <div ref={scrollContainerRef}>
          <InfiniteScroll
            dataLength={fonts.length}
            next={onLoadMore}
            hasMore={hasMore}
            loader={
              <div className="flex justify-center py-4">
                <div className="text-gray-500">加载中...</div>
              </div>
            }
            endMessage={
              <div className="flex justify-center py-4">
                <div className="text-gray-500">已显示全部字体</div>
              </div>
            }
            scrollableTarget="window"
          >
            <div className="grid">
              {fonts.map((font, index) => (
                <ItemFont
                  key={`${font.id}-${index}`}
                  info={font}
                  txt={txt}
                  style={{ fontSize }}
                  onSaveState={onSaveState}
                />
              ))}
            </div>
          </InfiniteScroll>
        </div>
      )}
    </section>
  );
}
