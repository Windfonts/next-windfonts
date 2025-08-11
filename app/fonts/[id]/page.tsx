import { Button, Divider, Pill } from '@mantine/core';
import Link from 'next/link';
import { SolarLink } from '@/components/icons/SolarLink';
import { Download } from '@/components/icons/Download';
import { SolarDangerTriangle } from '@/components/icons/SolarDangerTriangle';
import ActionArea from '@/components/fonts/ActionArea';
import Operation from '@/components/fonts/Operation';
import { getFontDownloadUrl, getFontFamilyName } from '@/utils/fontHelper';
import Breadcrumb from '@/components/BreadCrumb';
import Empty from '@/components/Empty';
import { TypefaceService } from '@/lib/services/typeface.service';
import { TypefaceOutput } from '@/types/typing';

export default async function Page({ params: { id } }: { params: { id: string } }) {
  try {
    const fontfamily = getFontFamilyName(id);
    const typefaceService = new TypefaceService();
    const previewInfoModel = await typefaceService.findFontName(fontfamily);
    const previewInfo = previewInfoModel as TypefaceOutput;
    if (!previewInfo) {
      return (
        <section className="mx-auto max-w-5xl py-10">
          <Breadcrumb items={[{ title: '字体库', href: '/fonts' }]} />
          <Empty>字体不存在</Empty>
        </section>
      );
    }
    const downloadUrl = getFontDownloadUrl(previewInfo);
    return (
      <section className="mx-auto max-w-5xl py-10">
        <Breadcrumb items={[{ title: '字体库', href: '/fonts' }, { title: previewInfo.name }]} />
        <div className="flex mt-6 justify-between">
          <div className="pr-32">
            <h1 className="text-4xl font-semibold">{previewInfo.name}</h1>
            <p className="text-1 mt-3 font-normal text-[rgba(63,63,70,1)]">
            由<span className="mx-1 font-semibold text-black">@{previewInfo.designer}</span>
            设计
            </p>
          </div>
          <div className="flex gap-4">
            <Button variant="transparent" className="text-[#27272A]">
              <Link href={`${previewInfo.fontFamily}/embed`} className="flex items-center gap-2">
                <SolarLink width={20} height={20} color="#27272A" />
                <span>获取嵌入代码</span>
              </Link>
            </Button>
            <Button variant="transparent" className="text-[#27272A]">
              <a
                href={downloadUrl}
                target="_blank"
                className="flex items-center gap-2"
                rel="noreferrer"
              >
                <Download height={16} width={16} />
                <span>下载字体</span>
              </a>
            </Button>
            <Operation fontInfo={previewInfo} />
          </div>
        </div>
        <Divider className="mt-10"></Divider>
        <div className="mt-10 flex justify-between">
          <div className="w-[31rem]">
            <h2 className="text-lg font-semibold">描述信息</h2>
            <p className="mt-4">{previewInfo?.description || '暂无'}</p>
            <h2 className="mt-10 text-lg font-semibold">字体分类</h2>
            <p className="mt-4">{previewInfo?.category || '暂无'}</p>
            <h2 className="mt-10 text-lg font-semibold">字体标签</h2>
            <div className="mt-4 flex gap-3">
              {previewInfo.tags ? (
                <Pill className="text-[rgba(0,0,0,0.8)]" size="lg">
                  {previewInfo?.tags}
                </Pill>
              ) : (
                '暂无'
              )}
            </div>
          </div>
          <div className="w-[29.5rem]">
            <ActionArea fontInfo={previewInfo} />
          </div>
        </div>
        <div className="mt-16 rounded-lg bg-[#F4F4F5] p-4 text-[#52525B]">
          <div className="flex items-center gap-1.5 text-base font-semibold">
            <SolarDangerTriangle width={19} height={19} color="#52525B" /> <span>使用提示</span>
          </div>
          <div className="font-400 mt-2 text-sm">
            <p>

            文风字体（Windfonts）所有源文件均收集自网络，大多数由本站智能程序自动整理发布，若有任何疑问请通过
              <a className="underline" href="https://windfonts.com/forums/">
              支持论坛
              </a>
            开贴或
              <a className="underline" href="https://windfonts.com/contact/ ">
              联系我们
              </a>
            。
            </p>
          </div>
        </div>
      </section>
    );
  } catch (error) {
    return (
      <section className="mx-auto max-w-5xl py-10">
        <Breadcrumb items={[{ title: '字体库', href: '/fonts' }]} />
        <Empty>获取字体信息失败</Empty>
      </section>
    );
  }
}
