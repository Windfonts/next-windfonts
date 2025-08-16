import { useState, useEffect } from 'react';

/**
 * 根据视窗高度动态计算每页显示的字体数量
 * @param itemHeight 每个字体项的预估高度（像素）
 * @param minItems 最小显示数量
 * @param maxItems 最大显示数量
 * @returns 计算出的每页显示数量
 */
export function useViewportBasedPagination(
  itemHeight: number = 200, // 每个字体项预估高度
  minItems: number = 5, // 最小显示数量
  maxItems: number = 20 // 最大显示数量
): number {
  const [itemsPerPage, setItemsPerPage] = useState(10); // 默认值

  useEffect(() => {
    const calculateItemsPerPage = () => {
      // 确保只在客户端执行
      if (typeof window === 'undefined') return;

      // 获取视窗高度
      const viewportHeight = window.innerHeight;

      // 减去页面其他元素的高度（导航栏、搜索框、页脚等）
      const headerHeight = 80; // 导航栏高度
      const searchHeight = 120; // 搜索和控制区域高度
      const footerHeight = 100; // 页脚和其他元素高度
      const padding = 40; // 额外的间距

      const availableHeight = viewportHeight - headerHeight - searchHeight - footerHeight - padding;

      // 计算可以显示的字体项数量
      const calculatedItems = Math.floor(availableHeight / itemHeight);

      // 确保在最小和最大值范围内
      const finalItems = Math.max(minItems, Math.min(maxItems, calculatedItems));

      setItemsPerPage(finalItems);
    };

    // 初始计算
    calculateItemsPerPage();

    // 监听窗口大小变化
    const handleResize = () => {
      calculateItemsPerPage();
    };

    window.addEventListener('resize', handleResize);

    // 清理事件监听器
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [itemHeight, minItems, maxItems]);

  return itemsPerPage;
}
