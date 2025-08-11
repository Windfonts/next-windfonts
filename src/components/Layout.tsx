import NextLink from 'next/link';
import Image from 'next/image';
import { COPYRIGHT, EXTRA_LINKS, SAFE_CODE } from '@/lib/config';
import '@/styles/layout.sass';
import { Nav } from './Nav';
import NavSearch from './fonts/NavSearch';
import { BagItem } from './ShoppingBag';

const headerClass =
  'h-full w-full absolute  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0';
export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <section className="relative flex h-full flex-col">
      <header className="relative bg-[rgba(255,255,255,0.18)]">
        <div className="absolute left-0 top-0 z-0 h-[4.25rem] w-full overflow-hidden">
          <Image
            src="/images/nav-bg.webp"
            alt=""
            width={3242}
            height={500}
            className="absolute -top-5 left-1/2 -translate-x-1/2 scale-110"
          />
        </div>
        <div className={`${headerClass} z-1 bg-[rgba(0,0,0,0.73)]`}></div>
        <nav className="relative z-10 mx-auto flex h-[4.25rem] max-w-5xl items-center justify-between">
          <ul className="brush-nav flex h-full items-center gap-10">
            <li className="icon">
              <NextLink href="/">
                <Image
                  src="/icon.webp"
                  alt="文风字体"
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-lg"
                />
              </NextLink>
            </li>
            <Nav />
          </ul>
          <ul className="flex-end flex items-center gap-[1.875rem]">
            <li>
              <NavSearch />
            </li>
            <li>
              <BagItem size={24} badgeProps={{ size: 'xs' }} />
            </li>
          </ul>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer>
        <div className="relative flex h-16 items-center justify-center bg-[#F4F4F5]">
          <div className="extra-links">
            {EXTRA_LINKS.map((item) => (
              <NextLink
                target="_blank"
                className="extra-link-item relative border-b border-solid border-transparent py-1.5 hover:border-black hover:text-black"
                key={item.path}
                href={item.path}
              >
                {item.label}
              </NextLink>
            ))}
          </div>
        </div>
        <div className="flex h-7 items-center justify-center bg-[rgba(0,0,0,0.8)] text-sm text-[rgba(255,255,255,0.25)]">
          <span>{SAFE_CODE}</span>
          <span className="ml-4">{COPYRIGHT}</span>
        </div>
      </footer>
    </section>
  );
}
