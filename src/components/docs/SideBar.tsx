'use client';

import { Box, Divider, Flex, Group, Text, UnstyledButton } from '@mantine/core';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useHover } from '@mantine/hooks';
import { sortPosts, allCoreContent } from 'pliny/utils/contentlayer';
import { allDocs } from 'contentlayer/generated';
import { Earth, Tool, Book, IconPage, IconProps, IconExternal } from '@/components/icons';

interface SidebarConfig {
  [slug: string]: {
    [section: string]: {
      [slug: string]:
        | string
        | {
            // title
            name: string;
            external: string; // url
          };
    };
  };
}
interface SectionsData {
  [slug: string]: {
    title: string;
    icon: React.FC<IconProps>;
  };
}

const sections: SectionsData = {
  'getting-started': {
    title: '快速开始',
    icon: Earth,
  },
  api: {
    title: 'API',
    icon: Tool,
  },
  guides: {
    title: '常见问题',
    icon: Book,
  },
  'change-log': {
    title: '更新日志',
    icon: IconPage,
  },
};

interface RouteItemProps {
  slug: string;
  title: string;
  Icon: React.FC<IconProps>;
  active?: boolean;
}

const RouteItem = ({ slug, title, Icon, active }: RouteItemProps) => {
  const { hovered, ref } = useHover<HTMLAnchorElement>();

  return (
    <UnstyledButton
      className={`flex rounded-s px-6 py-2 hover:bg-zinc-100 ${active ? 'bg-zinc-100' : ''}`}
      component={Link}
      href={`/docs/${slug}`}
      ref={ref}
    >
      <Group>
        <Icon height={18} />
        <Text fw={active ?? hovered ? 700 : 400}>{title}</Text>
      </Group>
    </UnstyledButton>
  );
};

interface SectionItemProps {
  slug: string;
  title: string;
  external?: string;
  active?: boolean;
  toggle?: () => void;
}

const SectionItem = ({ slug, title, external, active, toggle }: SectionItemProps) => {
  const handleToggle = () => {
    // Wait to allow the browser to load new docs
    setTimeout(() => {
      toggle?.();
    }, 100);
  };

  return (
    <UnstyledButton
      className="mb-1 items-center rounded-s px-6 py-2 hover:bg-zinc-100"
      component={Link}
      href={external ?? `/docs/${slug}`}
      onClick={handleToggle}
      data-active={active}
    >
      <Group justify="space-between">
        <Text fw={active ? 700 : 400}>{title}</Text>
        {external && <IconExternal />}
      </Group>
    </UnstyledButton>
  );
};

interface LeftSidebarProps {
  toggle?: () => void;
}

const LeftSidebar = ({ toggle }: LeftSidebarProps) => {
  const { slug: route } = useParams();
  const routeSection = route?.[0] as keyof SidebarConfig;
  const sectionSlug = route?.[1] as keyof SidebarConfig[typeof routeSection];
  const sortedCoreContents = allCoreContent(sortPosts(allDocs));

  // 有子集的路由才显示子菜单
  const sidebarConfig = sortedCoreContents
    .filter((item) => item.slugList[0] === routeSection && item.slugList[1])
    .sort((a, b) => a.order - b.order);
  return (
    <Box
      component="nav"
      className="sticky left-0 top-10 flex flex-col border border-solid border-zinc-200 px-6 py-4"
    >
      {Object.entries(sections).map(([slug, { title, icon }]) => (
        <RouteItem key={slug} slug={slug} title={title} Icon={icon} active={route?.[0] === slug} />
      ))}
      <Divider mb="xs" mt="md" />
      <Flex className="flex flex-col px-2 py-4">
        {sidebarConfig.map((section) => (
          <SectionItem
            key={section.path}
            slug={section.slug}
            title={section.title}
            active={sectionSlug === section.slugList[1]}
            toggle={toggle}
          />
        ))}
      </Flex>
    </Box>
  );
};

export default LeftSidebar;
