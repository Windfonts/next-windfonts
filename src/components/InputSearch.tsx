'use client';

import { Input } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { SearchIcon } from './icons';

export default function InputSearch() {
  const router = useRouter();
  return (
    <Input
      size="lg"
      radius={54}
      title="输入后按enter键搜索"
      placeholder="搜索海量免费字体"
      classNames={{
        input: 'bg-[#F4F4F5] border-none pl-8 pr-10',
      }}
      onKeyDown={(e) => {
        if (e.code === 'Enter' && e.currentTarget.value) router.push(`/fonts?keyword=${e.currentTarget.value}`);
      }}
      rightSection={<SearchIcon width={24} height={24} />}
    />
  );
}
