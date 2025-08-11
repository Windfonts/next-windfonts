'use client';

import { ActionIcon, Anchor, Breadcrumbs, Flex } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { ArrowBack } from './icons';

export default function Breadcrumb({ items }:{ items:{ title:string, href?:string }[] }) {
  const router = useRouter();
  return (
    <Flex gap="lg">
      <Anchor className="color-zinc-900" onClick={() => { router.back(); }} underline="hover">
        <ActionIcon variant="light" size="lg">
          <ArrowBack />
        </ActionIcon>
      </Anchor>
      <Breadcrumbs>
        {
          items.map((item, index) => (
            <Anchor className="color-zinc-900" href={item.href} key={index} size="sm" underline={item.href ? 'hover' : 'never'}>
              {item.title}
            </Anchor>
          ))
        }
      </Breadcrumbs>
    </Flex>
  );
}
