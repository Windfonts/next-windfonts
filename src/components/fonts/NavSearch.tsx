'use client';

import { useState } from 'react';
import { Input, CloseButton } from '@mantine/core';
import { useRouter, useSearchParams } from 'next/navigation';
import { SearchIcon } from '@/components/icons';

export default function NavSearch() {
  const router = useRouter();
  const search = useSearchParams();
  const [searchVal, setSearchVal] = useState<string | undefined>(search.get('keyword') || '');
  return (
    <Input
      inputSize="md"
      radius={33}
      value={searchVal}
      rightSectionPointerEvents="all"
      onChange={(e) => {
        setSearchVal(e.currentTarget.value.trim());
      }}
      placeholder="搜索字体"
      classNames={{ input: 'border-none pl-5 pr-10' }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          router.push(
            `/fonts?keyword=${encodeURIComponent(searchVal || '')}${search.get('tag') ? `&tag=${search.get('tag')}` : ''}`
          );
        }
      }}
      rightSection={
        searchVal ? (
          <CloseButton
            size="sm"
            onClick={() => {
              setSearchVal('');
              router.push(`/fonts${search.get('tag') ? `?tag=${search.get('tag')}` : ''}`);
            }}
          />
        ) : (
          <SearchIcon color="#000" width={18} height={18} />
        )
      }
    />
  );
}
