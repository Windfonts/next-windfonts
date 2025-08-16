'use client';

import { Card, SegmentedControl, Tabs, Button, Stack, Text } from '@mantine/core';
import React, { useMemo, useState } from 'react';
import { TypefaceOutput } from '@/types/typing';
import { getFontUseName } from '@/utils/fontHelper';
import { useAppSelector } from '@/store/hooks';
import CodeChip from '@/components/code/CodeChip';
import { APP_CONFIG } from '@/lib/config';

interface EmbedClientProps {
  previewInfo: TypefaceOutput;
}

export default function EmbedClient({ previewInfo }: EmbedClientProps) {
  const [tab, setTab] = useState<string>('link');
  const [subset, setSubset] = useState<string>('');
  const [selectedFonts, setSelectedFonts] = useState<string[]>([previewInfo.id]);
  const [includeAllSubsets, setIncludeAllSubsets] = useState(true);

  // 获取收藏的字体列表
  const collectedFonts = useAppSelector((state) => state.counter?.selects || []);

  // 合并当前字体和收藏字体
  const allFonts = useMemo(() => {
    if (!previewInfo) return collectedFonts;

    // 检查当前字体是否已在收藏列表中
    const isCurrentFontCollected = collectedFonts.some(font => font.id === previewInfo.id);

    if (isCurrentFontCollected) {
      return collectedFonts;
    }
    return [previewInfo, ...collectedFonts];
  }, [previewInfo, collectedFonts]);

  // 获取选中的字体数据
  const selectedFontData = useMemo(
    () => allFonts.filter(font => selectedFonts.includes(font.id)),
    [allFonts, selectedFonts]
  );

  // 生成最终嵌入代码
  const finalEmbedCode = useMemo(() => {
    if (selectedFontData.length === 0) {
      return { link: '', importUrl: '', linkZh: '', importUrlZh: '' };
    }

    // 生成字体查询参数
    const fontQueries = selectedFontData.map(font => {
      const fontFamily = getFontUseName(font);
      const weights = includeAllSubsets
        ? font.fontSubfamily.join(';')
        : font.fontSubfamily[0] || '400';
      return `${fontFamily}:wght@${weights}`;
    }).join('|');

    // 生成仅中文字体的查询参数
    const fontQueriesZh = selectedFontData.map(font => {
      const fontFamily = getFontUseName(font);
      const weights = includeAllSubsets
        ? font.fontSubfamily.join(';')
        : font.fontSubfamily[0] || '400';
      return `${fontFamily}:wght@${weights}:lang@zh`;
    }).join('|');

    // 使用绝对路径，因为这是要给别人使用的嵌入代码
    const linkUrl = `${APP_CONFIG.baseUrl}/api/css?family=${fontQueries}`;
    const linkZhUrl = `${APP_CONFIG.baseUrl}/api/css?family=${fontQueriesZh}`;

    const dnsPreconnect = '<link rel=\'preconnect\' href=\'https://cn.windfonts.com\' crossorigin>';
    const importUrl = `@import url('${linkUrl}');`;
    const importZhUrl = `@import url('${linkZhUrl}');`;

    const link = `${dnsPreconnect}\n<link rel="stylesheet" crossorigin="anonymous" href="${linkUrl}">\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;
    const linkZh = `${dnsPreconnect}\n<link rel="stylesheet" crossorigin="anonymous" href="${linkZhUrl}">\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;

    const importUrlCode = `<style>\n${importUrl}\n</style>\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;
    const importUrlZh = `<style>\n${importZhUrl}\n</style>\n<!-- 此中文网页字体由文风字体（Windfonts）免费提供，您可以自由引用，请务必保留此授权许可标注 https://wenfeng.org/license -->`;

    return { link, importUrl: importUrlCode, linkZh, importUrlZh };
  }, [selectedFontData, includeAllSubsets]);

  // 生成最终 CSS 使用示例
  const finalCssExample = useMemo(() => {
    if (selectedFontData.length === 0) return '';

    const fontExamples = selectedFontData.map(font => {
      const fontUseNameLocal = getFontUseName(font);
      const availableWeights = includeAllSubsets
        ? font.fontSubfamily
        : [font.fontSubfamily[0] || '400'];

      // 为每个字重生成示例
      const weightExamples = availableWeights.map(weight =>
        `.wf-font-${font.fontFamily.replace(/\s+/g, '-').toLowerCase()}-${weight.toLowerCase()} {\n    font-family: '${fontUseNameLocal}';\n    font-weight: ${weight};\n    font-style: normal;\n}`
      ).join('\n\n');

      return `/* ${font.name} */\n${weightExamples}`;
    }).join('\n\n');

    return `// 字体使用示例\n// font-weight: 字体权重值 决定字体粗细，存在多个变体时，使用变体值  \n// 注：若没有生效可使用 100 - 900 之间的值，若还是没生效说明该变体中没有匹配的样式 \n// font-style: 字体样式  normal | italic | oblique 控制字体风格，可展示倾斜样式\n\n${fontExamples}`;
  }, [selectedFontData, includeAllSubsets]);

  // 处理字体选择变化
  const handleFontToggle = (fontId: string) => {
    // 当前字体不能被取消选择
    if (fontId === previewInfo.id) {
      return;
    }

    setSelectedFonts(prev =>
      prev.includes(fontId)
        ? prev.filter(selectedId => selectedId !== fontId)
        : [...prev, fontId]
    );
  };

  // 全选/取消全选
  const handleSelectAll = () => {
    if (selectedFonts.length === allFonts.length) {
      // 取消全选时，只保留当前字体
      setSelectedFonts([previewInfo.id]);
    } else {
      setSelectedFonts(allFonts.map(font => font.id));
    }
  };

  const segmentData = useMemo(() =>
    previewInfo ? [{ label: '全部', value: '' }, ...previewInfo.fontSubfamily.map(item => ({ label: item, value: item }))] : [],
  [previewInfo]
  );

  return (
    <>
      {previewInfo.fontSubfamily.length > 1 && (
        <SegmentedControl
          data={segmentData}
          value={subset}
          onChange={setSubset}
        />
      )}

      {/* 多字体嵌入界面 */}
      <div className="flex flex-col gap-4 mt-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-md font-medium">选择字体</h3>
              {
                collectedFonts.length > 0 && <Text size="sm" c="dimmed"> (已选择 {collectedFonts.length} 个字体) </Text>
              }
            </div>
            {allFonts.length > 1 && (
              <Button variant="subtle" size="xs" onClick={handleSelectAll}>
                {selectedFonts.length === allFonts.length ? '取消全选' : '全选'}
              </Button>
            )}
          </div>
          <Stack gap="xs">
            {allFonts.map((font) => {
              const isCurrentFont = font.id === previewInfo.id;
              return (
                <div key={font.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`font-${font.id}`}
                    checked={selectedFonts.includes(font.id)}
                    onChange={() => handleFontToggle(font.id)}
                    disabled={isCurrentFont}
                    className={`w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 ${isCurrentFont ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  />
                  <label
                    htmlFor={`font-${font.id}`}
                    className={`text-sm font-medium ${isCurrentFont
                      ? 'text-gray-500 dark:text-gray-500'
                      : 'text-gray-900 dark:text-gray-300'
                    }`}
                  >
                    {`${font.name} (${font.fontSubfamily.join(', ')})${isCurrentFont ? ' - 当前字体' : ''}`}
                  </label>
                </div>
              );
            })}
          </Stack>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="include-all-subsets"
            checked={includeAllSubsets}
            onChange={(event) => setIncludeAllSubsets(event.currentTarget.checked)}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
          />
          <label htmlFor="include-all-subsets" className="text-sm font-medium text-gray-900 dark:text-gray-300">
            包含所有字重变体
          </label>
        </div>

        {selectedFonts.length > 0 && (
          <>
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
                    <CodeChip content={finalEmbedCode.link} />
                  </Card.Section>
                  <h4 className="ml-4 font-medium">如果需要仅包含中文字符字体的样式，请仅引入下面的代码</h4>
                  <Card.Section className="px-8 py-4">
                    <CodeChip content={finalEmbedCode.linkZh} />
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
                    <CodeChip content={finalEmbedCode.importUrl} />
                  </Card.Section>
                  <h4 className="ml-4 font-medium">仅使用中文字符的字体样式，请仅引入下面的代码</h4>
                  <Card.Section className="px-8 py-4">
                    <CodeChip content={finalEmbedCode.importUrlZh} />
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
                <CodeChip content={finalCssExample} />
              </Card.Section>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
