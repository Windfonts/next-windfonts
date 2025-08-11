'use client';

import type { TextProps } from '@mantine/core';
import { Box, Text, UnstyledButton } from '@mantine/core';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import type { HeadingsData } from '@/hooks/useHeadingsData';
import { useHeadingsData } from '@/hooks/useHeadingsData';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

interface HeadingItemProps extends HeadingsData, TextProps {
  active: string;
}

const HeadingItem = (heading: HeadingItemProps) => {
  const isActive = heading.active === heading.id;
  return (
    <>
      <Box
        style={(theme) => ({
          borderLeft: isActive
            ? `1px solid ${theme.colors.red}`
            : `1px solid ${theme.colors.wfColors[1]}`,
        })}
      >
        <UnstyledButton key={heading.id} component={Link} href={`#${heading.id}`}>
          <Text fz={15} fw={isActive ? 700 : 400} pl={heading.pl ?? 16} py={4}>
            {heading.title}
          </Text>
        </UnstyledButton>
      </Box>
      <div className="box-border">
        {heading.items &&
          heading.items.length > 0 &&
          heading.items.map((child) => (
            <HeadingItem key={child.id} active={heading.active} pl={32} {...child} />
          ))}
      </div>
    </>
  );
};

export const TableOfContents = () => {
  // 找到 h2, h3 元素
  const { slug: params } = useParams();
  const { nestedHeadings } = useHeadingsData(params[1] ?? '');

  const [activeId, setActiveId] = useState<string>(nestedHeadings[0]?.id ?? '');
  useIntersectionObserver(setActiveId, (params[1] as string) ?? '');

  return (
    <nav className="sticky right-0 top-10 ml-auto mt-7 w-60">
      <div className="top-4 mt-2 box-border">
        {nestedHeadings.map((heading) => (
          <HeadingItem key={heading.id} active={activeId} {...heading} />
        ))}
      </div>
    </nav>
  );
};
