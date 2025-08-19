'use client';

import { useEffect } from 'react';
import { TypefaceOutput } from '@/types/typing';

export default function useCssLoader(info: TypefaceOutput, current?: string) {
  useEffect(() => {
    // 如果current为undefined，则不加载CSS
    if (current === undefined) {
      return;
    }

    const curr = current || info.fontSubfamily[0];
    const loadedStyleElements: HTMLStyleElement[] = [];

    const loadFontCSS = async () => {
      // 确保只在客户端执行
      if (typeof window === 'undefined') return;

      const url = `/api/css?family=${info.fontFamily}&subset=${curr}`;

      try {
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.text();
          if (!data) return;
          const styleElement = document.createElement('style');
          styleElement.textContent = data;
          styleElement.setAttribute('data-font-family', info.fontFamily);
          styleElement.setAttribute('data-font-subset', current);

          document.head.appendChild(styleElement);
          loadedStyleElements.push(styleElement);
        }
      } catch (error) {
        console.error('Failed to load font CSS:', error);
      }
    };

    loadFontCSS();

    // 清理函数：组件卸载时移除注入的 CSS
    function clearfn() {
      loadedStyleElements.forEach(element => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
      });
    }
    // eslint-disable-next-line consistent-return
    return clearfn;
  }, [info, current]);
}
