'use client';

import { Box, Flex, Input, SegmentedControl, Button, Tooltip } from '@mantine/core';
import { domToPng } from 'modern-screenshot';
import { useState, useEffect } from 'react';
import SizeSlider from '@/components/fonts/SizeSlider';
import { useFontSetting } from '@/hooks/useFontSetting';
import ColorPickerModal from '@/components/DialogColorPicker';
import { TypefaceOutput } from '@/lib/types/typeface';
import { getFontUseName } from '@/utils/fontHelper';
import useCssLoader from '@/hooks/useCssLoader';
import { Overlap, Save, TextColor } from '@/components/icons';

export default function ActionArea({ fontInfo }: { fontInfo: TypefaceOutput }) {
  const {
    fontSize,
    setSize,
    txt,
    setTxt,
    color, setColor,
    fontWeight,
    setFontWeight,
    backgroundColor,
    setBackgroundColor,
  } = useFontSetting(
    fontInfo.fontSubfamily[0],
  );
  const fontFamily = getFontUseName(fontInfo);

  // 延迟加载字体CSS，组件挂载后再加载
  const [shouldLoadCss, setShouldLoadCss] = useState(false);

  useEffect(() => {
    // 延迟加载，避免初始渲染时的重复请求
    const timer = setTimeout(() => {
      setShouldLoadCss(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useCssLoader(fontInfo, shouldLoadCss ? fontWeight : undefined);

  const saveText = () => {
    // 确保只在客户端执行
    if (typeof window === 'undefined') return;

    const previewElement = document.getElementById('previewArea');
    if (!previewElement) return;

    domToPng(previewElement)
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.setAttribute('download', 'wenfeng-text.png');
        link.click();
      })
      .catch((error) => {
        console.error('Failed to save screenshot:', error);
      });
  };
  return (
    <>
      {fontInfo.fontSubfamily.length > 1 && (
        <Box pb="md">
          <SegmentedControl
            value={fontWeight}
            onChange={setFontWeight}
            data={fontInfo.fontSubfamily
              .map((item) => ({ label: item, value: item }))}
          />
        </Box>)}
      <Flex justify="space-between" align="center">
        <h3 className="font-semibold">即时预览</h3>
        <Flex className="text-sm" w="340">
          <SizeSlider size={fontSize} setFontSize={setSize} />
          <div className="ml-2 flex items-center whitespace-nowrap">
            <ColorPickerModal value={color} onChange={setColor}>
              <>
                <span className="mr-2">文字</span>
                <TextColor />
              </>
            </ColorPickerModal>
          </div>
          <div className="flex items-center whitespace-nowrap">
            <ColorPickerModal value={backgroundColor} onChange={setBackgroundColor}>
              <>
                <span className="mr-2">背景</span>
                <Overlap />
              </>
            </ColorPickerModal>
          </div>
        </Flex>
      </Flex>
      <Input
        size="lg"
        variant="filled"
        className="mt-4"
        radius="md"
        classNames={{
          input: 'border-none text-base',
        }}
        rightSection={<div className="text-black">预览</div>}
        placeholder="输入文字预览"
        value={txt}
        onChange={(e) => setTxt(e.target.value)}
      />
      <div className="relative">
        <Tooltip label="点击可保存当前预览效果截图">
          <Button onClick={saveText} className="absolute top-0 right-0" px="10" variant="light"> <Save /></Button>
        </Tooltip>
        <div
          id="previewArea"
          className="mt-2 min-h-64 rounded-lg border border-zinc-200 px-10 py-16"
          style={{
            fontSize,
            fontFamily,
            backgroundColor,
            fontWeight,
            color,
          }}
        >
          {txt || '文风字体，展示文字之美'}
        </div>
      </div>

    </>
  );
}
