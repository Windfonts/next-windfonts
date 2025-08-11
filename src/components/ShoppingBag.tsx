'use client';

import NextLink from 'next/link';
import Image from 'next/image';
import { Affix, Badge, BadgeProps } from '@mantine/core';
import { useMemo } from 'react';
import { ShoppingBag } from '@/components/icons/ShoppingBag';
import { useAppSelector } from '@/store/hooks';

export function BagItem({ size = 24, badgeProps }: { size?: number; badgeProps?: BadgeProps }) {
  const selects = useAppSelector((state) => state.counter?.selects);
  const Bag = useMemo(() => {
    if (selects && selects.length > 0) {
      return (
        <div className="relative">
          <Badge size="md" className="absolute -right-1 top-0" circle color="red" {...badgeProps}>
            {selects.length}
          </Badge>
          <NextLink href="/fonts/shopping-bag">
            <ShoppingBag width={size} height={size} color="#fff" />
          </NextLink>
        </div>
      );
    }
    return (
      <NextLink href="/fonts/shopping-bag">
        <ShoppingBag width={size} height={size} color="#fff" />
      </NextLink>
    );
  }, [selects]);
  return Bag;
}

export function AffixBag() {
  return (
    <Affix position={{ bottom: 32, right: 32 }}>
      <div className="relative flex h-[4.5rem] w-[4.5rem] items-center justify-center overflow-hidden rounded-full bg-black">
        <Image
          src="/images/nav-bg.webp"
          alt=""
          width={3242}
          height={500}
          className="absolute left-1/2 top-1/2 z-0 max-w-none -translate-x-1/2 -translate-y-1/2 scale-50"
        />
        <div className="z-2 absolute left-0 top-0 h-full w-full bg-black opacity-70" />
        <div className="relative z-10">
          <BagItem size={38} />
        </div>
      </div>
    </Affix>
  );
}
