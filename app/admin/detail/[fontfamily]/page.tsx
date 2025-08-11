import { Box, Text, Table, AccordionControl, AccordionPanel, TableTbody, TableThead, TableTr, TableTh, Title, Accordion, AccordionItem, Flex, Card, PillGroup, Pill, Divider } from '@mantine/core';
import { UnicodeRange } from '@japont/unicode-range';

import { ReactNode } from 'react';
import { TypefaceFileItemDetail, TypefaceOutput } from '@/types/typing';
import { getFontReportUrl } from '@/utils/fontHelper';
import Breadcrumb from '@/components/BreadCrumb';
import QueryInput from '@/components/QueryInput';
import { TypefaceService } from '@/lib/services/typeface.service';

const items = [
  { title: '字体管理', href: '/admin/manage' },
  { title: '字体详情' },
];

function RangeAnalyze({ data }: { data: TypefaceFileItemDetail[] }) {
  const range: [string, number, number][] = [
    ['基本汉字', 0x4e00, 0x9fa5],
    ['基本汉字补充', 0x9fa6, 0x9fff],
    ['扩展A', 0x3400, 0x4dbf],
    ['扩展B', 0x20000, 0x2a6df],
    ['扩展C', 0x2a700, 0x2b738],
    ['扩展D', 0x2b740, 0x2b81d],
    ['扩展E', 0x2b820, 0x2cea1],
    ['扩展F', 0x2ceb0, 0x2ebe0],
    ['扩展G', 0x30000, 0x3134a],
    ['康熙部首', 0x2f00, 0x2fd5],
    ['部首扩展', 0x2e80, 0x2ef3],
    ['兼容汉字', 0xf900, 0xfad9],
    ['兼容扩展', 0x2f800, 0x2fa1d],
    ['PUA(GBK)部件', 0xe815, 0xe86f],
    ['部件扩展', 0xe400, 0xe5e8],
    ['PUA增补', 0xe600, 0xe6cf],
    ['汉字笔画', 0x31c0, 0x31e3],
    ['汉字结构', 0x2ff0, 0x2ffb],
    ['汉语注音', 0x3105, 0x312f],
    ['注音扩展', 0x31a0, 0x31ba],
    ['〇', 0x3007, 0x3007],
  ];
  const columns = [
    {
      title: '位置',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '存在',
      dataIndex: 'existLen',
      key: 'existLen',
    },
    {
      title: '已存统计',
      dataIndex: 'exist',
      key: 'exist',
    },
    {
      title: '不存在',
      dataIndex: 'voidsLen',
      key: 'voidsLen',
    },
    {
      title: '缺失',
      dataIndex: 'voids',
      key: 'voids',
    },
    {
      title: '覆盖率',
      dataIndex: 'coverage',
      key: 'coverage',
    },

  ];
  const total = data.reduce((col, cur) => {
    if (cur.chars.startsWith('U+')) {
      return (
        col + String.fromCharCode(...UnicodeRange.parse(cur.chars.split(',')))
      );
    }
    return col + cur.chars;
  }, '');
  const result = range.map(([name, min, max]) => {
    let exist = '';
    let voids = '';
    for (let i = min; i <= max; i++) {
      const char = String.fromCharCode(i);
      const isExist = total.includes(char);
      if (isExist) exist += char;
      else voids += char;
    }
    const existLen = exist.length;
    const voidsLen = voids.length;
    const coverage = `${((existLen * 100) / (existLen + voidsLen)).toFixed(2)}%`;
    return { name, exist, existLen, voidsLen, voids, coverage } as Record<string, number | string>;
  });

  return (
    <>
      <Table horizontalSpacing="lg" verticalSpacing="lg" withRowBorders={false} withTableBorder={false}>
        <TableThead className="bg-zinc-100 ">
          <TableTr>
            {columns.map((col) => (
              <TableTh key={col.key}>{col.title}</TableTh>
            ))}
          </TableTr>
        </TableThead>
        <TableTbody>
          {result.map((item) => (
            <TableTr key={item.name}>
              {columns.map((col) => (
                <TableTh key={`${item.name}-${col.key}`}>
                  {

                    col.dataIndex === 'voids' ? (
                      item.voids.toString().length ? <QueryInput chars={item[col.dataIndex] as string} /> : '无缺失'
                    ) : col.dataIndex === 'exist' ? (
                      item.exist.toString().length ? <QueryInput chars={item[col.dataIndex] as string} text="显示已包含的文字" /> : '无包含的字符'
                    ) : item[col.dataIndex]
                  }
                </TableTh>
              ))}
            </TableTr>))}
        </TableTbody>
      </Table>
    </>);
}
function CharList({ data }: { data: TypefaceFileItemDetail[] }) {
  function _formatBytes(bytes: number, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${Number.parseFloat((bytes / k ** i).toFixed(dm))} ${sizes[i]}`;
  }
  const desc = data.map((i) => {
    const chars = i.chars.startsWith('U+')
      ? String.fromCharCode(...UnicodeRange.parse(i.chars.split(',')))
      : i.chars;
    return {
      name: i.name,
      size: _formatBytes(i.size),
      chars,
    };
  });

  return (
    <Accordion radius="xs" variant="filled">
      {
        desc.map((item) => (
          <AccordionItem key={item.name} value={item.name}>
            <AccordionControl pl="0">
              <Flex gap="sm">
                <Text w="100" fw="bold">{item.name}</Text>
                <Divider orientation="vertical" />
                <Text w="100">字符数：{item.chars.length}</Text>
                <Divider orientation="vertical" />
                <Text>大小：{item.size}</Text>
              </Flex>

            </AccordionControl>
            <AccordionPanel fw="normal">{item.chars}</AccordionPanel>
          </AccordionItem>
        ))
      }
    </Accordion>
  );
}

const baseFields = [
  {
    label: '字体名称',
    value: 'name',
  },
  {
    label: '字体简写',
    value: 'fontFamily',
  },
  {
    label: '变体',
    value: 'fontSubfamily',
  },
  {
    label: '字体分类',
    value: 'category',
  },
  {
    label: '字体标记',
    value: 'tags',
  },
  {
    label: '字体作者',
    value: 'designer',
  },
  {
    label: '字体版权信息',
    value: 'copyright',
  },
  {
    label: '字体描述',
    value: 'description',
  },
  {
    label: '字体许可',
    value: 'license',
  },

];
export default async function Detail({ params }: { params: { fontfamily: string } }) {
  try {
    const typefaceService = new TypefaceService();
    const dataModel = await typefaceService.findFontName(params.fontfamily);
    const data = dataModel?.dataValues as TypefaceOutput;
    if (!data) {
      return <div>字体不存在</div>;
    }
    const reportUrls = getFontReportUrl(data as any);
    const subTypefaceOutput = await Promise.all(reportUrls.map((url) => fetch(url, { method: 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      } }).then((json) => json.json())));
    return (
      <Box>
        <Breadcrumb items={items} />
        <Box py="lg">
          <Title order={4}>基本信息</Title>
          <Card withBorder shadow="xs" my="lg">
            <Flex justify="left" direction="column" gap="lg">
              {
                baseFields.map((i) => (
                  <Flex key={i.value}>
                    <Text fw="bold" className="" w={140}>{i.label}：</Text>
                    {i.value === 'fontSubfamily' ?
                      (
                        <PillGroup>
                          {(data[i.value] as string[])?.map((j: string, idx) => (
                            <Pill size="lg" key={idx}>{j}</Pill>
                          ))}
                        </PillGroup>
                      ) : <Text size="md" fw="light" flex={1}>{data[i.value as keyof typeof data] as ReactNode}</Text>
                    }
                  </Flex>
                ))
              }
            </Flex>
          </Card>
        </Box>
        <Title order={4} py="md">变体分包信息</Title>
        <Accordion variant="separated">
          {
            subTypefaceOutput.map((i, index) => (
              <AccordionItem key={index} value={i.css.style}>
                <AccordionControl>
                  <Title order={2} c="violet">{i.css.style}</Title>
                </AccordionControl>
                <AccordionPanel>
                  <Title size="md" py="sm">字符范围统计</Title>
                  <RangeAnalyze data={i.data} />
                  <Title size="md" py="sm">字体分包大小统计</Title>
                  <CharList data={i.data} />
                </AccordionPanel>
              </AccordionItem>
            ))
          }
        </Accordion>
      </Box>
    );
  } catch (error) {
    return <div>获取字体信息失败</div>;
  }
}
