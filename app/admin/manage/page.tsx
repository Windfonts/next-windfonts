'use client';

import { Table, Pagination, Button, Group, Select, Input, Box, LoadingOverlay, Center, Text } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { ReactNode, useEffect, useMemo, useState, useCallback } from 'react';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { requestGet, requestPost } from '@/utils/request';
import { CATEGORY, LANGUAGES, TAGS } from '@/lib/config';

// 常量配置
const PAGE_SIZE = 10;
const DEBOUNCE_DELAY = 300;

// TypeScript 类型定义
interface FontItem {
  id: string;
  name: string;
  tags: string[];
  category: string;
  languages: string[];
  fontSubfamily: string[];
  fontFamily: string;
  updated_at: string;
  created_at: string;
}

interface PageData {
  page: number;
  total: number;
}

interface ColumnConfig {
  dataIndex: keyof FontItem | 'operations';
  title: string;
  key: string;
}

interface ApiResponse {
  data: {
    dataList: FontItem[];
    page: number;
    pageTotal: number;
  };
}

const COLUMNS: ColumnConfig[] = [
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

// 筛选器组件
interface FontFiltersProps {
  keywords: string;
  setKeywords: (value: string) => void;
  category: string | null;
  setCategory: (value: string | null) => void;
  tags: string | null;
  setTags: (value: string | null) => void;
  languages: string | null;
  setLanguages: (value: string | null) => void;
}

const FontFilters = ({
  keywords,
  setKeywords,
  category,
  setCategory,
  tags,
  setTags,
  languages,
  setLanguages,
}: FontFiltersProps) => (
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
);

// 操作按钮组件
interface FontActionsProps {
  fontFamily: string;
  fontId: string;
  onUpdate: (id: string) => void;
  onDelete: (id: string) => void;
}

const FontActions = ({ fontFamily, fontId, onUpdate, onDelete }: FontActionsProps) => {
  const router = useRouter();

  return (
    <Group justify="center" wrap="nowrap">
      <Button variant="light" size="xs" onClick={() => router.push(`/admin/detail/${fontFamily}`)}>详情</Button>
      <Button variant="filled" size="xs" onClick={() => router.push(`/admin/update/${fontFamily}`)}>编辑</Button>
      <Button variant="filled" color="green" size="xs" onClick={() => onUpdate(fontId)}>更新</Button>
      <Button variant="light" color="red" onClick={() => onDelete(fontId)} size="xs">删除</Button>
    </Group>
  );
};

// 表格行组件
interface FontTableRowProps {
  element: FontItem;
  onUpdate: (id: string) => void;
  onDelete: (id: string) => void;
}

const FontTableRow = ({ element, onUpdate, onDelete }: FontTableRowProps) => (
  <Table.Tr key={element.id}>
    {COLUMNS.map((col: ColumnConfig) => {
      let content: ReactNode = (<div className="whitespace-nowrap">{element[col.dataIndex as keyof FontItem]}</div>);

      if (col.dataIndex === 'operations') {
        content = (
          <FontActions
            fontFamily={element.fontFamily}
            fontId={element.id}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        );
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
    })}
  </Table.Tr>
);

// 自定义Hook：字体列表数据管理
const useFontList = (filters: {
  tags?: string | null;
  keywords: string;
  languages?: string | null;
  category?: string | null;
}) => {
  const [dataSource, setDataSource] = useState<FontItem[]>([]);
  const [pageData, setPageData] = useState<PageData>({ page: 1, total: 0 });
  const [loading, setLoading] = useState(false);

  // 使用防抖搜索
  const [debouncedKeywords] = useDebouncedValue(filters.keywords, DEBOUNCE_DELAY);

  const requestData = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const res: ApiResponse = await requestPost('/api/fonts/list', {
        pageData: { page, size: PAGE_SIZE },
        tags: filters.tags || undefined,
        keywords: debouncedKeywords || undefined,
        languages: filters.languages || undefined,
        category: filters.category || undefined,
      });
      setDataSource(res.data.dataList);
      setPageData({ page: res.data.page, total: res.data.pageTotal });
    } catch (error) {
      notifications.show({
        title: '错误',
        message: '获取数据失败，请重试',
        color: 'red',
        position: 'top-right',
      });
    } finally {
      setLoading(false);
    }
  }, [filters.tags, debouncedKeywords, filters.languages, filters.category]);

  const autoUpdate = useCallback(async (id: string) => {
    setLoading(true);
    try {
      await requestGet(`/api/fonts/auto_update/${id}`);
      requestData(pageData.page);
      notifications.show({ title: '提示', message: '更新成功', color: 'green', position: 'top-center' });
    } catch {
      notifications.show({ title: '提示', message: '更新失败，请待会儿重试', color: 'red', position: 'top-center' });
    } finally {
      setLoading(false);
    }
  }, [pageData.page, requestData]);

  const deleteFont = useCallback((id: string) => modals.openConfirmModal({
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
      try {
        await requestPost('/api/fonts/delete', { id });
        notifications.show({ title: '提示', message: '删除成功！', color: 'green', position: 'top-right' });
        requestData(pageData.page);
      } catch {
        notifications.show({ title: '错误', message: '删除失败，请重试', color: 'red', position: 'top-right' });
      }
    },
  }), [pageData.page, requestData]);

  useEffect(() => {
    requestData(1);
  }, [requestData]);

  return {
    dataSource,
    pageData,
    loading,
    requestData,
    autoUpdate,
    deleteFont,
  };
};

export default function Manage() {
  const [tags, setTags] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [languages, setLanguages] = useState<string | null>(null);
  const [keywords, setKeywords] = useState<string>('');

  // 使用自定义Hook管理字体列表数据
  const {
    dataSource,
    pageData,
    loading,
    requestData,
    autoUpdate,
    deleteFont,
  } = useFontList({ tags, keywords, languages, category });
  const rows = useMemo(() => dataSource?.map((element) => (
    <FontTableRow
      key={element.id}
      element={element}
      onUpdate={autoUpdate}
      onDelete={deleteFont}
    />
  )), [dataSource, autoUpdate, deleteFont]);

  // 空状态组件
  const EmptyState = () => (
    <Center py={60}>
      <Box ta="center">
        <Text size="lg" c="dimmed" mb="xs">
          暂无字体数据
        </Text>
        <Text size="sm" c="dimmed">
          {keywords || category || tags || languages
            ? '没有找到符合条件的字体，请尝试调整筛选条件'
            : '还没有添加任何字体，请先添加字体'}
        </Text>
      </Box>
    </Center>
  );

  return (
    <Box pos="relative">
      <LoadingOverlay
        visible={loading}
        overlayProps={{ radius: 'sm', blur: 2 }}
        loaderProps={{ color: 'blue', type: 'bars' }}
      />
      <FontFilters
        keywords={keywords}
        setKeywords={setKeywords}
        category={category}
        setCategory={setCategory}
        tags={tags}
        setTags={setTags}
        languages={languages}
        setLanguages={setLanguages}
      />

      {!loading && (!dataSource || dataSource.length === 0) ? (
        <EmptyState />
      ) : (
        <>
          <Table.ScrollContainer minWidth={400}>
            <Table highlightOnHover withRowBorders={false} horizontalSpacing="lg" verticalSpacing="lg">
              <Table.Thead>
                <Table.Tr>
                  {COLUMNS.map((col: ColumnConfig, i: number) => (
                    <Table.Th className="whitespace-nowrap" key={i}>{col.title}</Table.Th>
                  ))}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody className="min-h-96">
                {rows}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>

          {pageData.total > 0 && (
            <Center mt={24}>
              <Pagination
                value={pageData.page}
                total={pageData.total}
                onChange={requestData}
                size="sm"
                withEdges
              />
            </Center>
          )}
        </>
      )}
    </Box>
  );
}
