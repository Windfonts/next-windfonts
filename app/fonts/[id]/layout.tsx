import { TypefaceService } from '@/lib/services/typeface.service';
import { TypefaceOutput } from '@/types/typing';
import { getFontFamilyName } from '@/utils/fontHelper';
import Breadcrumb from '@/components/BreadCrumb';
import Empty from '@/components/Empty';
import { FontDataProvider } from '@/components/fonts/FontDataProvider';

interface FontLayoutProps {
  children: React.ReactNode;
  params: { id: string };
}

export default async function FontLayout({ children, params: { id } }: FontLayoutProps) {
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

    return (
      <FontDataProvider previewInfo={previewInfo}>
        {children}
      </FontDataProvider>
    );
  } catch (error) {
    return (
      <section className="mx-auto max-w-5xl py-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">加载字体信息失败</h1>
          <p className="mt-2 text-gray-600">请稍后重试</p>
        </div>
      </section>
    );
  }
}
