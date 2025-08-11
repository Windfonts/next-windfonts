'use client';

import { Box, Button, Flex, Fieldset, Select, Space, Textarea, TextInput, CloseButton, LoadingOverlay, MultiSelect } from '@mantine/core';
import { useEffect, useState } from 'react';
import { notifications } from '@mantine/notifications';
import { modals } from '@mantine/modals';
import { useRouter } from 'next/navigation';
import { omitBy } from 'lodash-es';
import { requestPost } from '@/utils/request';
import { CATEGORY, LANGUAGES, TAGS } from '@/lib/config';
import { TypefaceOutput } from '@/types/typing';
import Breadcrumb from '@/components/BreadCrumb';

const required = ['name'];

export default function Update({ params }:{ params: { fontfamily: string } }) {
  const router = useRouter();
  const [detail, setDetail] = useState<TypefaceOutput>({
    fontFamily: '',
    fontSubfamily: [],
    license: '',
    tags: '',
    category: '',
    languages: '',
    copyright: '',
    designer: '',
    name: '',
    id: '',
    description: ' ',
    version: '',
    created_at: new Date(),
    updated_at: new Date(),
  });
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    requestPost(`/api/fonts/detail/${params.fontfamily}`, {
      fontFamily: params.fontfamily,
    })
      .then((res:{ data: TypefaceOutput }) => {
        const data = omitBy(res.data, (val) => val === null);
        setDetail({ ...detail, ...data });
      });
  }, []);

  const save = async () => {
    setLoading(true);
    try {
      for (const key of required) {
        if (!detail[key as keyof TypefaceOutput]) throw new Error(`${key}是必填项`);
      }
      await requestPost('/api/fonts/update', detail);
      setLoading(false);
      notifications.show({
        title: '提示',
        message: '更新成功',
        color: 'green',
        position: 'top-right',
      });
      router.back();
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

  const deleteSubset = (name:string) => {
    if (detail.fontSubfamily?.length === 1) {
      notifications.show({
        title: '提示',
        message: '至少需要保留一个变体',
        color: 'red',
        position: 'top-right',
      });
      return;
    }

    modals.openConfirmModal({
      title: '提示',
      children: (
        <Box>
          确定要删除该字体的{name}变体吗？
        </Box>
      ),
      labels: { confirm: '确定', cancel: '取消' },
      onConfirm: () => {
        setDetail({
          ...detail,
          fontSubfamily: detail.fontSubfamily?.filter(item => item !== name),
        });
      },
    });
  };

  return (
    <Box px="lg">
      <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: 'sm', blur: 2 }} />
      <Breadcrumb items={[{ title: '字体管理', href: '/admin/manage' }, { title: '更新字体信息' }]} />
      <Fieldset legend="更新字体信息" mt="lg">
        <TextInput
          label="字体名称"
          placeholder="请输入中文名称"
          description="最多可输入20个字符"
          value={detail?.name}
          onChange={(val) => setDetail({ ...detail, name: val.target.value })} />
        <Space h="md" />
        <Fieldset className="px-0 border-none" classNames={{ legend: 'font-medium text-sm' }} legend="变体">
          <Flex gap="lg" bd="gray">
            {
              detail.fontSubfamily?.map((item, index) => (
                <Button
                  key={index}
                  variant="light"
                  className="text-black"
                  rightSection={
                    <CloseButton component="a" title="点击删除" onClick={() => deleteSubset(item)} />}>
                  {item}
                </Button>
              ))
            }
          </Flex>
        </Fieldset>
        <TextInput
          label="版本号"
          maxLength={20}
          placeholder="请输入字体版本号，只能输入数字和小数点"
          value={detail.version}
          onChange={(e) => setDetail({ ...detail, version: e.target.value.trim() })}
        />
        <Select label="分类" placeholder="请选择分类" description="用于标记字体所属的分类，仅用于字体筛选" data={CATEGORY} value={detail.category} onChange={(val) => val && setDetail({ ...detail, category: val })} />
        <Space h="md" />
        <MultiSelect
          label="语言"
          placeholder="请选择语言"
          description="字体所属的语言体系，仅用于字体筛选，不等于该字体包只包含该语言的字体样式"
          data={LANGUAGES}
          value={detail.languages.split('、')}
          onChange={(val) => val && setDetail({ ...detail, languages: val.join('、') })} />
        <Space h="md" />
        <Select
          label="标签"
          placeholder="请选择标签"
          description="中文字体常用来区别字体样式的分类方法，例如宋体，黑体等"
          data={TAGS}
          value={detail.tags}
          onChange={(val) => val && setDetail({ ...detail, tags: val })} />
        <Space h="md" />
        <Textarea
          label="作者"
          placeholder="请输入作者信息"
          value={detail.designer}
          onChange={(e) => setDetail({ ...detail, designer: e.target.value })} />
        <Space h="md" />
        <Textarea
          label="描述"
          placeholder="请输入描述信息"
          value={detail.description}
          onChange={(e) => setDetail({ ...detail, description: e.target.value })} />
        <Space h="md" />
        <Flex gap="lg">
          <Button onClick={save}>保存</Button>
          <Button variant="light" onClick={() => router.back()}>取消</Button>
        </Flex>
      </Fieldset>
    </Box>
  );
}
