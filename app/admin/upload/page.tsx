'use client';

import { Box, Button, Flex, Fieldset, Select, Space, Textarea, TextInput, LoadingOverlay, FileInput, MultiSelect } from '@mantine/core';
import { useState } from 'react';
import { notifications } from '@mantine/notifications';

import { useRouter } from 'next/navigation';
import { upload } from '@/utils/request';
import { CATEGORY, LANGUAGES, TAGS } from '@/lib/config';
import { TypefaceInput } from '@/types/typing';

type IDetail = Partial<TypefaceInput>;
export default function Upload() {
  const router = useRouter();
  const [detail, setDetail] = useState<IDetail>({
    version: '1.0.0',
    languages: LANGUAGES[0].value,
  });
  const [loading, setLoading] = useState(false);
  const save = async () => {
    if (!detail.name || !detail.name.trim()) {
      notifications.show({
        title: '提示',
        message: '请输入字体名称',
        color: 'red',
        position: 'top-right',
      });
      return;
    }
    if (!detail.fontFamily) {
      notifications.show({
        title: '提示',
        message: '请输入英文缩写',
        color: 'red',
        position: 'top-right',
      });
      return;
    }
    if (!detail.fontFile) {
      notifications.show({
        title: '提示',
        message: '请选择字体文件',
        color: 'red',
        position: 'top-right',
      });
      return;
    }
    if (!detail.fontSubfamily) {
      notifications.show({
        title: '提示',
        message: '请输入变体名称',
        color: 'red',
        position: 'top-right',
      });
      return;
    }
    try {
      setLoading(true);
      const data = new FormData();
      Object.keys(detail).forEach((key) => {
        if (detail[key as keyof IDetail]) {
          data.append(key, detail[key as keyof IDetail]);
        }
      });
      await upload('/api/fonts/create', data);
      notifications.show({
        title: '提示',
        message: '保存成功',
        color: 'green',
        position: 'top-right',
      });
      setLoading(false);
      router.push('/admin/manage');
    } catch (e) {
      notifications.show({
        title: '提示',
        position: 'top-right',
        message: (e as Error).message,
        color: 'red',
      });
      setLoading(false);
    }
  };
  const limitOnlyEn = (val:string, fields:string) => {
    const reg = /^[a-zA-Z]+$/g;
    if (reg.test(val) || !val) {
      setDetail({ ...detail, [fields]: val });
    }
  };
  return (
    <Box px="lg">
      <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: 'sm', blur: 2 }} />
      <Fieldset legend="字体上传">
        <TextInput
          label="字体名称"
          maxLength={20}
          placeholder="请输入中文名称"
          value={detail?.name}
          required
          description="最多可输入20个字符"
          onChange={(val) => setDetail({ ...detail, name: val.target.value })} />
        <Space h="md" />
        <TextInput
          label="英文简写"
          required
          maxLength={20}
          description="字体使用时会用到的字体名称，对应css中的font-family属性，如：font-family: PingFangSC-Regular; 字体库如果已经存在该名称，则会是该字体的文件的替换以及信息的更新操作"
          placeholder="请输入英文缩写，只能输入英文字母"
          value={detail.fontFamily}
          onChange={(e) => limitOnlyEn(e.target.value.trim(), 'fontFamily')}
        />
        <Space h="md" />
        <Select
          required
          label="变体名称"
          description="可设置为字体的font-weight属性，如：font-weight: normal; 建议输入：normal、lighter、bold、bolder，输入其他字符无法作为font-weight的值生效"
          placeholder="请选择变体名称"
          value={detail.fontSubfamily}
          data={[
            { value: 'thin', label: 'thin (100)' },
            { value: 'extralight', label: 'extralight (200)' },
            { value: 'light', label: 'light (300)' },
            { value: 'normal', label: 'normal (400)' },
            { value: 'medium', label: 'medium (500)' },
            { value: 'semibold', label: 'semibold (600)' },
            { value: 'bold', label: 'bold (700)' },
            { value: 'extrabold', label: 'extrabold (800)' },
            { value: 'black', label: 'black (900)' },
            { value: 'extrablack', label: 'extrablack (1000)' },
          ]}
          onChange={(val) => val && setDetail({ ...detail, fontSubfamily: val })}
        />
        <Space h="md" />
        <TextInput
          label="版本号"
          maxLength={20}
          placeholder="请输入字体版本号，只能输入数字和小数点"
          value={detail.version}
          onChange={(e) => setDetail({ ...detail, version: e.target.value.trim() })}
        />
        <Space h="md" />
        <Select label="分类" placeholder="请选择分类" description="用于标记字体所属的分类，仅用于字体筛选" data={CATEGORY} value={detail?.category} onChange={(val) => val && setDetail({ ...detail, category: val })} />
        <Space h="md" />
        <MultiSelect
          label="语言"
          placeholder="请选择语言"
          description="字体所属的语言体系，仅用于字体筛选，不等于该字体包只包含该语言的字体样式"
          data={LANGUAGES}
          value={detail?.languages?.split('、')}
          onChange={(val) => val && setDetail({ ...detail, languages: val.join('、') })} />
        <Space h="md" />
        <Select
          label="标签"
          placeholder="请选择标签"
          description="中文字体常用来区别字体样式的分类方法，例如宋体，黑体等"
          data={TAGS}
          value={detail?.tags}
          onChange={(val) => val && setDetail({ ...detail, tags: val })} />
        <Space h="md" />
        <Textarea label="作者" placeholder="请输入作者信息" value={detail?.designer} onChange={(e) => setDetail({ ...detail, designer: e.target.value })} />
        <Space h="md" />
        <Textarea label="描述" placeholder="请输入描述信息" value={detail?.description} onChange={(e) => setDetail({ ...detail, description: e.target.value })} />
        <Space h="md" />
        <FileInput
          label="上传字体文件"
          required
          description="字体源文件，会被拆分成woff2格式，用于web引用，仅支持.ttf、otf格式文件，建议上传ttf格式，otf格式可能会存在问题"
          placeholder="点击选择文件"
          accept=".ttf,.otf"
          onChange={(file) => setDetail({ ...detail, fontFile: file })} />
        <Space h="md" />
        <FileInput label="上传授权文件" accept=".docx,.doc,.txt,.pdf,.md" placeholder="点击选择字体授权文件" onChange={(file) => setDetail({ ...detail, licenseFile: file })} />
        <Space h="md" />
        <Flex gap="lg">
          <Button onClick={save}>保存</Button>
          <Button variant="light" onClick={() => router.back()}>取消</Button>
        </Flex>
      </Fieldset>
    </Box>
  );
}
