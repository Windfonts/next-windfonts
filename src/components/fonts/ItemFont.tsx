'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import Link from 'next/link';
import React, { type CSSProperties, useState } from 'react';
import { Button } from '@mantine/core';
import { BookMark } from '@/components/icons';
import { add, remove } from '@/store/features/counterSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Download } from '@/components/icons/Download';
import { Delete } from '@/components/icons/Delete';
import { TypefaceOutput } from '@/types/typing';
import { getFontDownloadUrl, getFontUseName } from '@/utils/fontHelper';
import useCssLoader from '@/hooks/useCssLoader';

export default function ItemFont({
  info,
  txt,
  style,
  status = 'preview',
  onSaveState,
}: {
  info: TypefaceOutput;
  txt: string;
  style?: CSSProperties;
  status?: 'operation' | 'preview';
  onSaveState?: () => void;
}) {
  const [parent] = useAutoAnimate();
  const dispatch = useAppDispatch();
  const selects = useAppSelector((state) => state.counter?.selects);
  const fontFamily = getFontUseName(info);
  const downloadUrl = getFontDownloadUrl(info);

  const [isHovered, setIsHovered] = useState(false);

  // 默认加载字体CSS
  useCssLoader(info, info.fontSubfamily[0]);

  return (
    <div
      className="mb-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div ref={parent} className="flex h-[2.25rem] items-center justify-between">
        <div className="flex items-center">
          <h2 className="mb-0 text-xl font-semibold">{info.name}</h2>
          <p
            className="ml-4 max-w-80 truncate text-xs text-[rgba(113,113,122,1)]"
            title={info.designer}
          >
            作者：
            {info.designer || '--'}
          </p>
          <span className="ml-4 h-3.5 w-px bg-[rgba(228,228,231,1)]" />
          <p className="ml-4 text-xs text-[rgba(113,113,122,1)]">
            可选样式：
            {info.fontSubfamily.length}
          </p>
        </div>
        {isHovered && (
          status === 'operation' ? (
            <div className="flex gap-4">
              <Button variant="transparent" className="text-[#27272A]">
                <a
                  href={downloadUrl}
                  target="_blank"
                  className="flex items-center gap-2"
                  rel="noreferrer"
                >
                  <Download height={16} width={16} />
                  <span>下载字体</span>
                </a>
              </Button>
              <Button
                variant="filled"
                className="bg-red-500"
                radius="xl"
                onClick={() => dispatch(remove(info.id))}
              >
                <Delete width={20} height={20} />
                <span className="ml-1">移除字体</span>
              </Button>
            </div>
          ) : (
            <>
              {selects?.find((item) => item.id === info?.id) ? (
                <Button
                  variant="filled"
                  className="bg-black"
                  radius="xl"
                  onClick={() => dispatch(remove(info.id))}
                >
                  <Delete width={20} height={20} />
                  <span className="ml-1">移除选择</span>
                </Button>
              ) : (
                <Button
                  variant="filled"
                  className="bg-black"
                  radius="xl"
                  onClick={() => dispatch(add(info))}
                >
                  <BookMark width={20} height={20} />
                  <span className="ml-1">加入选择</span>
                </Button>
              )}
            </>
          )
        )}
      </div>
      <div className="leading-15 mt-4 cursor-pointer" style={{ ...style, fontFamily }}>
        <Link
          href={`/fonts/${getFontUseName(info)}`}
          onClick={() => {
          // 保存当前状态以便返回时恢复
            if (onSaveState) {
              onSaveState();
            }
          }}
        >
          {txt || '文风字体'}
        </Link>
      </div>
    </div>
  );
}
