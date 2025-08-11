import { Fragment } from 'react';
import NextLink from 'next/link';
import Image from 'next/image';
import Layout from '@/components/StaticLayout';
import { TAGS } from '@/lib/config';
import InputSearch from '@/components/InputSearch';

export const dynamic = 'force-static';

export default function Home() {
  return (
    <Layout>
      <article className="absolute flex h-full w-full items-center justify-center">
        <div className="flex w-[45rem] flex-col items-center">
          <div className="relative z-10 mb-10 h-[3.25rem] w-[15.375rem]">
            <Image
              className="absolute left-0 top-0 h-full w-full"
              src="/images/logo-bar.webp"
              width={1148}
              height={242}
              alt="文风字体"
            />
          </div>
          <div className="w-full px-10">
            <InputSearch />
          </div>
          <div className="tags-nav mt-8 flex h-[7.25rem] items-center justify-center">
            {TAGS.map((item, index) => (
              <Fragment key={item.value}>
                {index !== 0 && <span className="h-full w-px bg-[rgba(255,255,255,0.4)]" />}
                <NextLink
                  href={`/fonts?tag=${item.value}`}
                  className="relative flex h-full w-20 cursor-pointer flex-col items-center justify-between text-[rgba(255,255,255,0.4)]"
                >
                  {item.label.split('').map((it) => (
                    <span className="z-1 relative leading-none" key={it}>
                      {it}
                    </span>
                  ))}
                </NextLink>
              </Fragment>
            ))}
          </div>
        </div>
      </article>
    </Layout>
  );
}
