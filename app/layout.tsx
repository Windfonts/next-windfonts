import '@mantine/core/styles.css';
import React, { ReactNode } from 'react';
import { MantineProvider, ColorSchemeScript } from '@mantine/core';
import { Metadata } from 'next';
import { theme } from '@/theme';
import { SessionProvider } from '@/components/providers/SessionProvider';

import '@/styles/globals.css';

export const metadata: Metadata = {
  title: '文风字体 - 感受字体之美',
  description:
    '字体库，免费字体, 楷体，宋体，手写体, 隶书, 篆书, 草书, 仿宋, 黑体,  思源, 等线, 圆体, 等宽字体 , 等宽字体, 等线体 , 硬笔书法 , 创意字体 ，海量字体免费使用',
  generator: 'Next.js + Nest.js + TypeScript + React.js ',
  applicationName: 'next-windfonts',
  referrer: 'origin-when-cross-origin',
  keywords: ['subset', 'fonts', '免费字体', '字体库', '字体'],
  authors: [{ name: 'weixiaoduo', url: 'https://www.weixiaoduo.com/' }],
  publisher: 'windfonts.com',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/icon.webp',
    other: {
      rel: 'apple-touch-icon-precomposed',
      url: '/icon.webp',
    },
  },
  robots: {
    index: false,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: false,
      noimageindex: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // manifest: 'https://nextjs.org/manifest.json',
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="dns-prefetch" href="//windfonts.com/" />
        <link rel="dns-prefetch" href="//app.windfonts.com/" />
        <link rel="dns-prefetch" href="//cn.windfonts.com/" />
        <ColorSchemeScript />
      </head>
      <body>
        <SessionProvider>
          <MantineProvider theme={theme}>{children}</MantineProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
