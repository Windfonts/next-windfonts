'use client';

import { NavLink, Stack, Text, Button, Divider, Group } from '@mantine/core';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { IconLogout, IconUser } from '@tabler/icons-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
  };

  return (
    <Stack gap="md">
      {/* 用户信息 */}
      <Group gap="xs">
        <IconUser size={16} />
        <Text size="sm" fw={500}>
          {session?.user?.name || '管理员'}
        </Text>
      </Group>

      <Divider />

      {/* 导航菜单 */}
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

      <Divider />

      {/* 登出按钮 */}
      <Button
        variant="light"
        color="red"
        size="sm"
        leftSection={<IconLogout size={16} />}
        onClick={handleSignOut}
      >
        退出登录
      </Button>
    </Stack>
  );
}
