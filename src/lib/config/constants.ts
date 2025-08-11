export const EXTRA_LINKS = [
  {
    label: '文风字体',
    path: 'https://windfonts.com ',
  },
  {
    label: 'Cravatar 头像',
    path: ' https://cravatar.com',
  },
  {
    label: 'adminCDN',
    path: 'https://admincdn.com',
  },
  {
    label: '方块字库',
    path: 'https://fontsquare.com',
  },
  {
    label: '文派开源',
    path: 'https://wenpai.org',
  },
  {
    label: '字体下载',
    path: 'https://wenfeng.org',
  },
];

export const NAV_ROUTES = [
  {
    label: '首页',
    path: '/',
    key: 'home',
  },
  {
    label: '字体库',
    path: '/fonts',
    key: 'fonts',
  },
  {
    label: '文档',
    path: '/docs',
    key: 'docs',
  },
];

export const SAFE_CODE =
  'Copyright © 2025 Windfonts 文风字体, All Rights Reserved. 文派（广州）科技有限公司；版权所有· 粤ICP备2023091240号-3';
export const COPYRIGHT = '';

export const CATEGORY = ['无衬线字体', '衬线', '粗衬线字体', '脚本', 'Mono', '手写体'].map(
  (item) => ({ label: item, value: item })
);

export const TAGS = [
  { label: '黑体' },
  { label: '宋体' },
  { label: '楷体' },
  { label: '隶书' },
  { label: '拼音' },
  { label: '硬笔手写' },
  { label: '毛笔书法' },
  { label: '卡通创意' },
  { label: '其他' },
].map((item) => ({ ...item, value: item.label }));

export const LANGUAGES = ['简体中文', '繁体中文', '英语', '日文', '韩文'].map((item) => ({
  label: item,
  value: item,
}));

export const FONT_WEIGHT = [
  'bold',
  'normal',
  'lighter',
  'bolder',
];
