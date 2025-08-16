'use client';

import Breadcrumb from '@/components/BreadCrumb';
import { useFontData } from '@/components/fonts/FontDataProvider';
import EmbedClient from '@/components/fonts/EmbedClient';
import { getFontUseName } from '@/utils/fontHelper';

export default function EmbedPage() {
  const { previewInfo } = useFontData();
  const fontUseName = getFontUseName(previewInfo);
  return (
    <section className="mx-auto max-w-5xl py-10">
      <Breadcrumb items={[{ title: '字体库', href: '/fonts' }, { title: previewInfo.name, href: `/fonts/${fontUseName}` }, { title: '嵌入代码' }]} />
      <EmbedClient previewInfo={previewInfo} />
    </section>
  );
}
