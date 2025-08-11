'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { useWindowScroll } from 'react-use';
import NextLink from 'next/link';
import { useSearchParams } from 'next/navigation';
import { omitBy } from 'lodash-es';
import { TAGS } from '@/lib/config';

const TagWrapper = ({
  children,
}: {
  children: (tag: { label: string; value: string }) => React.ReactNode;
}) => (
  <div className="relative mx-auto h-full w-full max-w-5xl">
    <div className="nav-top-bar absolute left-0 top-0 z-0 h-full w-full opacity-[0.07]" />
    <ul className="z-1 tags-nav relative flex h-full w-full justify-center">
      {TAGS.map((tag, index) => (
        <Fragment key={index}>
          {index !== 0 && <li className="w-px bg-[rgba(0,0,0,0.14)]" />}
          <li className="h-full w-[7.5rem] px-3">{children(tag)}</li>
        </Fragment>
      ))}
    </ul>
  </div>
);

export default function FloatNavMenu() {
  const navRef = useRef<HTMLDivElement>(null);
  const { y } = useWindowScroll();
  const [floatVisible, setFloatVisible] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    if (navRef.current) {
      const { top } = navRef.current.getBoundingClientRect();
      const shouldShow = top < -150;

      if (shouldShow !== floatVisible) {
        setFloatVisible(shouldShow);
      }
    }
  }, [y, floatVisible]);

  return (
    <div className="z-10">
      {floatVisible && (
        <nav className="fixed top-0 h-[3.375rem] w-full overflow-hidden bg-[rgb(238,238,238)] py-3 z-50">
          <TagWrapper>
            {(tag: { label: string; value: string }) => (
              <NextLink
                href={{
                  pathname: '/fonts',
                  query: omitBy(
                    {
                      tag: searchParams.get('tag') === tag.value ? null : tag.value,
                      keyword: searchParams.get('keyword'),
                    },
                    (val) => typeof val !== 'string'
                  ),
                }}
                className={`float-item relative flex h-full cursor-pointer flex-col items-center justify-between py-1 text-[rgba(0,0,0,0.6)] ${searchParams.get('tag') === tag.value ? 'active' : ''}`}
              >
                <span className="relative z-10 leading-none">{tag.label}</span>
              </NextLink>
            )}
          </TagWrapper>
        </nav>
      )}
      <nav
        ref={navRef}
        className="relative h-[11.25rem] w-full overflow-hidden bg-[rgba(238,238,238,0.6)] py-8"
      >
        <TagWrapper>
          {(tag: { label: string; value: string }) => (
            <NextLink
              href={{
                pathname: '/fonts',
                query: omitBy(
                  {
                    tag: searchParams.get('tag') === tag.value ? null : tag.value,
                    keyword: searchParams.get('keyword'),
                  },
                  (val) => typeof val !== 'string'
                ),
              }}
              className={`relative flex h-full cursor-pointer flex-col items-center justify-between py-2 text-[rgba(0,0,0,0.6)] ${searchParams.get('tag') === tag.value ? 'active' : ''}`}
            >
              {tag.label.split('').map((item) => (
                <span key={item} className="relative z-10 leading-none">
                  {item}
                </span>
              ))}
            </NextLink>
          )}
        </TagWrapper>
      </nav>
    </div>
  );
}
