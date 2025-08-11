'use client';

import React from 'react';
import { Button, Input } from '@mantine/core';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import NextLink from 'next/link';
import { Delete } from '@/components/icons/Delete';
import TypefaceOutput from '@/components/fonts/ItemFont';
import { clear } from '@/store/features/counterSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import SizeSlider from '@/components/fonts/SizeSlider';
import { useFontSetting } from '@/hooks/useFontSetting';
import Empty from '@/components/Empty';

export default function ShoppingBag() {
  const [parent] = useAutoAnimate();
  const selects = useAppSelector((state) => state.counter?.selects);
  const selectLen = useAppSelector((state) => state.counter?.selects.length);
  const dispatch = useAppDispatch();
  const { fontSize, txt, setTxt, setSize } = useFontSetting();

  return (
    <section className="mx-auto max-w-5xl pt-10">
      <div className="flex justify-between">
        <h2 className="text-3xl">
          已获取
          {selectLen}
          个字体
        </h2>
        <Button
          className="flex cursor-pointer items-center"
          variant="transparent"
          onClick={() => dispatch(clear())}
        >
          <Delete width={20} height={20}></Delete>
          <span className="ml-2">删除所有</span>
        </Button>
      </div>
      <div className="mt-10 flex justify-between">
        <Input
          variant="unstyled"
          size="sm"
          placeholder="输入文字，即时预览"
          autoComplete="off"
          onChange={(e) => setTxt(e.target.value)}
          rightSection={<div className="font-semibold text-black">预览</div>}
          classNames={{
            wrapper: 'border-b  border-solid border-black-200 w-[18.75rem] ',
          }}
        />
        <div className="flex w-48 items-center">
          <SizeSlider
            setFontSize={setSize}
            size={fontSize}
            sliderProps={{
              color: 'red',
              thumbChildren: <div className="h-full w-full bg-[#941515]" />,
            }}
          />
        </div>
      </div>
      <div ref={parent} className="mt-4 min-h-80 py-8">
        {selects?.length ? (
          <>
            {selects?.map((item) => (
              <TypefaceOutput
                key={item.id}
                info={item}
                txt={txt}
                style={{ fontSize }}
                status="operation"
              />
            ))}
          </>
        ) : (
          <Empty>
            <span className="mt-4">暂无加入的字体</span>
          </Empty>
        )}
      </div>
      <div className="box-content flex h-20 items-center justify-end gap-6 py-1">
        <NextLink href="/docs/getting-started">
          <Button color="red" variant="transparent">
            查看如何使用
          </Button>
        </NextLink>
      </div>
    </section>
  );
}
