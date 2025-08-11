'use client';

import { Table, Pagination, Button, Group, Select, Input, Box, LoadingOverlay, Center, Text } from '@mantine/core';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { requestGet, requestPost } from '@/utils/request';
import { CATEGORY, LANGUAGES, TAGS } from '@/lib/config';

const columns = [
  {
    dataIndex: 'name',
    title: '字体名',
    key: 'name',
  },
  {
    dataIndex: 'tags',
    title: '标签',
    key: 'tags',
  },
  {
    dataIndex: 'category',
    title: '分类',
    key: 'category',
  },
  {
    dataIndex: 'languages',
    title: '语言',
    key: 'languages',
  },
  {
    dataIndex: 'fontSubfamily',
    title: '变体数量',
    key: 'fontSubfamily',
  },
  {
    dataIndex: 'updated_at',
    title: '更新时间',
    key: 'updated_at',
  },
  {
    dataIndex: 'operations',
    title: '操作',
    key: 'operations',
  },
];

type TableItems = Record<string, string | string[]>;
const pageSize = 10;
export default function Manage() {
  const router = useRouter();
  const [dataSource, setDataSource] = useState<TableItems[]>([]);

  const [pageData, setPageData] = useState({
    page: 1,
    total: 0,
  });
  const [tags, setTags] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [languages, setLanguages] = useState<string | null>(null);
  const [keywords, setKeywords] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const requestData = async (page:number) => {
    setLoading(true);
    const res = await requestPost('/api/fonts/list', { pageData: { page, size: pageSize }, tags: tags || undefined, keywords: keywords || undefined, languages: languages || undefined, category: category || undefined });
    setDataSource(res.data.dataList);
    setPageData({ page: res.data.page, total: res.data.pageTotal });
    setLoading(false);
  };
  useEffect(() => {
    requestData(1);
  }, [keywords, category, languages, tags]);

  const deleteFont = (id:string) => modals.openConfirmModal({
    title: '提示',
    centered: true,
    children: (
      <Text>
       字体删除后无法恢复，是否继续？
      </Text>
    ),
    labels: { confirm: '确定', cancel: '取消' },
    confirmProps: { color: 'red' },
    onConfirm: async () => {
      await requestPost('/api/fonts/delete', { id });
      notifications.show({ title: '提示', message: '删除成功！', color: 'green', position: 'top-right' });
      requestData(pageData.page);
    },
  });

  const autoUpdate = async (id:string) => {
    setLoading(true);
    try {
      await requestGet(`/api/fonts/auto_update/${id}`);
      setLoading(false);
      requestData(pageData.page);
      notifications.show({ title: '提示', message: '更新成功', color: 'green', position: 'top-center' });
    } catch {
      setLoading(false);
      notifications.show({ title: '提示', message: '更新失败，请待会儿重试', color: 'red', position: 'top-center' });
    }
  };
  const rows = useMemo(() => dataSource?.map((element) => (
    <Table.Tr key={element.id as string}>
      {
        columns.map((col) => {
          let content:ReactNode = (<div className="whitespace-nowrap">{ element[col.dataIndex]} </div>);
          if (col.dataIndex === 'operations') {
            content = (
              <Group justify="center" wrap="nowrap">
                <Button variant="light" size="xs" onClick={() => router.push(`/admin/detail/${element.fontFamily}`)}>详情</Button>
                <Button variant="filled" size="xs" onClick={() => router.push(`/admin/update/${element.fontFamily}`)}>编辑</Button>
                <Button variant="filled" color="green" size="xs" onClick={() => autoUpdate(element.id as string)}>更新</Button>
                <Button variant="light" color="red" onClick={() => deleteFont(element.id as string)} size="xs">删除</Button>
              </Group>);
          }
          if (col.dataIndex === 'created_at' || col.dataIndex === 'updated_at') {
            content = (
              <div className="whitespace-nowrap">
                {new Date(element[col.dataIndex] as string).toLocaleString()}
              </div>
            );
          }
          if (col.dataIndex === 'fontSubfamily') {
            content = (
              <>{element[col.dataIndex]?.length}</>
            );
          }
          return <Table.Td key={col.dataIndex}>{content}</Table.Td>;
        })
      }
    </Table.Tr>
  )),
  [dataSource]);

  return (
    <Box pos="relative">
      <LoadingOverlay visible={loading} />
      <Group>
        <Input
          value={keywords}
          onChange={(e) => setKeywords(e.currentTarget.value)}
          placeholder="搜索字体名称"
        />
        <Select
          placeholder="分类"
          data={CATEGORY}
          value={category}
          onChange={setCategory}
          clearable
        />
        <Select
          placeholder="标签"
          value={tags}
          onChange={setTags}
          data={TAGS}
          clearable
        />
        <Select
          placeholder="语言"
          data={LANGUAGES}
          value={languages}
          onChange={setLanguages}
          clearable
        />
      </Group>
      <Table.ScrollContainer minWidth={400}>
        <Table highlightOnHover withRowBorders={false} horizontalSpacing="lg" verticalSpacing="lg">
          <Table.Thead>
            <Table.Tr>
              {columns.map((col, i) => (
                <Table.Th className="whitespace-nowrap" key={i}>{col.title}</Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody className="min-h-96">
            {rows}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      <Center mt={24}>
        <Pagination value={pageData.page} total={pageData.total} onChange={requestData} />
      </Center>
    </Box>
  );
}
