import TOCInline from 'pliny/ui/TOCInline';
import type { MDXComponents } from 'mdx/types';
import {
  Divider,
  List,
  ListItem,
  Table,
  TableCaption,
  TableTbody,
  TableTd,
  TableTfoot,
  TableTh,
  TableThead,
  TableTr,
  Text,
  Title,
} from '@mantine/core';
import Pre from 'pliny/ui/Pre';
import CustomLink from './CustomLink';
import { Blockquote } from './code/Blockquote';

export const components: MDXComponents = {
  TOCInline,
  a: ({ children, href }: { children?: any; href?: string }) => (
    <CustomLink href={href!}>{children} </CustomLink>
  ),
  // Typography
  h1: (props: any) => <Title order={1} fw={700} fz={28} mt="lg" mb="sm" {...props} />,
  h2: (props: any) => <Title order={2} fw={700} fz={24} mt="lg" mb="sm" {...props} />,
  h3: (props: any) => <Title order={3} fw={700} fz={18} mt="lg" mb="sm" {...props} />,
  h4: (props: any) => <Title order={4} fw={700} fz={16} mt="lg" mb="sm" {...props} />,
  p: (props: any) => <Text fw={400} fz={15} {...props} />,

  // Lists
  ul: (props: any) => <List {...props} />,
  li: (props: any) => <ListItem mt="md" {...props} />,

  // Code
  pre: (props: any) => <Pre {...props} />, // Unnecessary pre as we use Code componen

  // Table
  table: (props: any) => <Table fz="sm" {...props} />,
  thead: (props: any) => <TableThead {...props} />,
  tbody: (props: any) => <TableTbody {...props} />,
  tr: (props: any) => <TableTr {...props} />,
  th: (props: any) => <TableTh {...props} />,
  td: (props: any) => <TableTd {...props} />,
  caption: (props: any) => <TableCaption {...props} />,
  tfoot: (props: any) => <TableTfoot {...props} />,

  // Other
  hr: (props: any) => <Divider mb="md" {...props} />,
  blockquote: (props: any) => <Blockquote {...props} />,
};
