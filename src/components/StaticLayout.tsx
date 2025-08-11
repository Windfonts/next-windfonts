import NextLink from 'next/link';
import Image from 'next/image';
import { COPYRIGHT, EXTRA_LINKS, SAFE_CODE } from '@/lib/config';
import { ShoppingBag } from './icons/ShoppingBag';
import '@/styles/layout.sass';
import { Nav } from './Nav';

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <section className="relative flex min-h-full flex-col">
      <Image
        className="absolute left-0 top-0 z-0 h-full w-full"
        src="/images/home.webp"
        width={1920}
        height={1485}
        alt="文风字体-感受字体之美"
      />
      <div className="z-1 absolute left-0 top-0 h-full w-full bg-[rgba(0,0,0,0.65)]" />
      <header className="z-2 relative bg-[rgba(255,255,255,0.18)]">
        <nav className="mx-auto flex h-[4.25rem] max-w-5xl items-center justify-between">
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
              <NextLink href="/fonts/shopping-bag">
                <ShoppingBag color="#fff" height={22} width={22} />
              </NextLink>
            </li>
          </ul>
        </nav>
      </header>
      <main className="z-2 relative min-h-[600px] flex-1">{children}</main>
      <footer className="z-2 relative">
        <div className="relative flex h-16 items-center justify-center bg-[rgba(0,0,0,0.8)]">
          <div className="absolute left-0 top-0 z-0 h-full w-full bg-[#FFFFFF12]" />
          <div className="extra-links">
            {EXTRA_LINKS.map((item) => (
              <NextLink
                target="_blank"
                className="extra-link-item relative border-b border-solid border-transparent py-1.5 text-[rgba(255,255,255,0.45)] hover:border-white hover:text-white"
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
