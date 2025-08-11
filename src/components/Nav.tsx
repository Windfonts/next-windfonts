'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ROUTES } from '@/lib/config';

export function Nav() {
  const pathname = usePathname();
  const isActive = (item: { path: string; key: string }) => pathname.split('/').includes(item.key);
  return (
    <>
      {NAV_ROUTES.map((item) => (
        <li
          key={item.path}
          className={`text-base hover:font-semibold ${isActive(item) ? 'active' : ''}`}
        >
          <NextLink href={item.path} className="text-white">
            {item.label}
          </NextLink>
        </li>
      ))}
    </>
  );
}
