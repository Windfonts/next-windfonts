'use client';

import { Card, SegmentedControl, Tabs } from '@mantine/core';
import React, { useMemo, useState } from 'react';
import { TypefaceOutput } from '@/types/typing';
import { getFontFamilyName, getFontUseName } from '@/utils/fontHelper';
import Breadcrumb from '@/components/BreadCrumb';
import Empty from '@/components/Empty';

import CodeChip from '@/components/code/CodeChip';

export default function Embed({ params: { id } }: { params: { id: string } }) {
  const [tab, setTab] = useState<string>('link');
  const [subset, setSubset] = useState<string>('');
  const [previewInfo, setPreviewInfo] = useState<TypefaceOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  React.useEffect(() => {
    async function loadFont() {
      try {
        const fontfamily = getFontFamilyName(id);
        const response = await fetch('/api/fonts/detail/name', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ fontFamily: fontfamily }),
        });

        if (!response.ok) {
          throw new Error('Failed to fetch font data');
        }

        const result = await response.json();
        if (result.code === 200) {
          setPreviewInfo(result.data);
        } else {
          throw new Error(result.message || 'Failed to load font');
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    loadFont();
  }, [id]);

  const fontUseName = useMemo(() => previewInfo ? getFontUseName(previewInfo) : '', [previewInfo]);
  const embedCode = useMemo(() => {
    if (previewInfo && typeof window !== 'undefined') {
      const fontFamily = getFontUseName(previewInfo);
      const subfamilies = subset ? [subset] : previewInfo.fontSubfamily;
      const weights = subfamilies.join(',');

      // 生成 link/@import 代码，改用可直接使用的 CSS 原始端点
      const linkUrl = `${window.location.origin}/api/css?name=${fontFamily}:wght@${weights}&display=swap&format=css`;
    const linkZhUrl = `${window.location.origin}/api/css?name=${fontFamily}:wght@${weights}&display=swap&lang=zh&format=css`;

      const importUrl = `@import url('${linkUrl}');`;
      const importZhUrl = `@import url('${linkZhUrl}');`;

      const link = `<link rel="stylesheet" crossorigin="anonymous" href="${linkUrl}">\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;
      const linkZh = `<link rel="stylesheet" crossorigin="anonymous" href="${linkZhUrl}">\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;

      const importUrlCode = `<style>\n${importUrl}\n</style>\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;
      const importUrlZh = `<style>\n${importZhUrl}\n</style>\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;

      return { link, importUrl: importUrlCode, importUrlZh, linkZh };
    }
    return {
      link: '',
      importUrl: '',
      linkZh: '',
      importUrlZh: '',
    };
  }, [previewInfo, subset]);
  const segmentData = useMemo(() => previewInfo ? [{ label: '全部', value: '' }, ...previewInfo.fontSubfamily.map(item => ({ label: item, value: item }))] : [], [previewInfo]);

  const weight = useMemo(() => previewInfo ? (subset || `${previewInfo.fontSubfamily.join('｜')}｜${[100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].join('｜')}`) : '', [subset, previewInfo]);

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl py-10">
        <Breadcrumb items={[{ title: '字体库', href: '/fonts' }]} />
        <div>加载中...</div>
      </section>
    );
  }

  if (error || !previewInfo) {
    return (
      <section className="mx-auto max-w-5xl py-10">
        <Breadcrumb items={[{ title: '字体库', href: '/fonts' }]} />
        <Empty>字体不存在</Empty>
      </section>
    );
  }
  return (
    <section className="mx-auto max-w-5xl py-10">
      <Breadcrumb items={[{ title: '字体库', href: '/fonts' }, { title: previewInfo.name, href: `/fonts/wenfeng-${previewInfo.fontFamily}` }, { title: '获取嵌入代码' }]} />
      <h2 className="text-4xl font-semibold my-6">{previewInfo.name}</h2>

      {previewInfo.fontSubfamily.length > 1 && <SegmentedControl
        data={segmentData}
        value={subset}
        onChange={setSubset} />}
      <Tabs className="mt-6" value={tab} onChange={(val) => val && setTab(val)}>
        <Tabs.List>
          <Tabs.Tab value="link">link</Tabs.Tab>
          <Tabs.Tab value="import">@import</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="link">
          <Card withBorder radius="sm" shadow="sm" className="mt-6">
            <Card.Section className="flex-col items-start pl-6 pt-5">
              <h1 className="mb-2 font-semibold">1.引入web项目</h1>
              <p className="ml-2">将代码放入你的 {'<head>'} 标签内</p>
            </Card.Section>
            <Card.Section className="p-8">
              <CodeChip content={embedCode.link} />
            </Card.Section>
            <h4 className="ml-4 font-medium">如果需要仅包含中文字符字体的样式，请仅引入下面的代码</h4>
            <Card.Section className="px-8 py-4">
              <CodeChip content={embedCode.linkZh} />
            </Card.Section>
          </Card>
        </Tabs.Panel>
        <Tabs.Panel value="import">
          <Card withBorder radius="sm" shadow="sm" className="mt-6">
            <Card.Section className="flex-col items-start pl-6 pt-5">
              <h1 className="mb-2 font-semibold">1.引入web项目</h1>
              <p className="ml-2">将代码放入你的 {'<head>'} 标签内</p>
            </Card.Section>
            <Card.Section className="p-8">
              <CodeChip content={embedCode.importUrl} />
            </Card.Section>
            <h4 className="ml-4 font-medium">仅使用中文字符的字体样式，请仅引入下面的代码</h4>
            <Card.Section className="px-8 py-4">
              <CodeChip content={embedCode.importUrlZh} />
            </Card.Section>
          </Card>
        </Tabs.Panel>
      </Tabs>

      <Card withBorder radius="sm" shadow="sm" className="mt-6 min-h-40">
        <Card.Section className="flex-col items-start pl-6 pt-5">
          <h1 className="mb-2 font-semibold">2.使用</h1>
          <p>代码使用示例</p>
        </Card.Section>

        <Card.Section className="mt-6 p-8 pt-2">
          <CodeChip
            content={`// font-weight: 字体权重值 决定字体粗细，存在多个变体时，使用变体值${previewInfo.fontSubfamily.join(', ')}。
// 注：若没有生效可使用 100 - 900 之间的值，若还是没生效说明该变体中没有匹配的样式
// font-style: 字体样式  normal | italic | oblique 控制字体风格，可展示倾斜样式
  .wf-font-example {
      font-family: '${fontUseName}'; // 固定值，不可修改
      font-weight: ${weight};
      font-style: normal | italic | oblique;
  }`}
          />
        </Card.Section>
      </Card>
    </section>
  );
}
