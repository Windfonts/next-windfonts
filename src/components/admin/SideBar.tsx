'use client';

import { NavLink } from '@mantine/core';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <>
      <NavLink
        href="/admin/manage"
        label="字体管理"
        active={pathname === '/admin/manage'}
      />
      <NavLink
        href="/admin/upload"
        label="字体上传"
        active={pathname === '/admin/upload'}
      />
    </>
  );
}
