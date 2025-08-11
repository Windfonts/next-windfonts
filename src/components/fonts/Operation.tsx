'use client';

import { Button } from '@mantine/core';
import { useMemo } from 'react';
import { BookMark } from '@/components/icons';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { add, remove } from '@/store/features/counterSlice';
import { Delete } from '@/components/icons/Delete';
import { TypefaceOutput } from '@/types/typing';

export default function Operation({ fontInfo }: { fontInfo: TypefaceOutput }) {
  const dispatch = useAppDispatch();
  const selects = useAppSelector((state) => state.counter?.selects);
  const hasItem = useMemo(
    () => selects?.find((item) => item.id === fontInfo?.id),
    [selects, fontInfo]
  );

  return (
    <>
      {hasItem ? (
        <Button
          variant="filled"
          className="bg-black"
          radius="xl"
          onClick={() => dispatch(remove(hasItem.id))}
        >
          <Delete width={20} height={20} />
          <span className="ml-1">移除字体</span>
        </Button>
      ) : (
        <Button
          variant="filled"
          className="bg-black"
          radius="xl"
          onClick={() => fontInfo && dispatch(add(fontInfo))}
        >
          <BookMark width={20} height={20} />
          <span className="ml-1">收藏字体</span>
        </Button>
      )}
    </>
  );
}
