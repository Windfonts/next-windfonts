'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import FloatNavMenu from './FloatNavMenu';
import ClientScrollViewList from './ClientScrollViewList';
import { AffixBag } from '@/components/ShoppingBag';
import { TypefaceOutput } from '@/lib/types/typeface';
import { useViewportBasedPagination } from '@/hooks/useViewportBasedPagination';

interface FontsClientWrapperProps {
  initialFonts: TypefaceOutput[];
}

export default function FontsClientWrapper({ initialFonts }: FontsClientWrapperProps) {
  const searchParams = useSearchParams();

  // 根据视窗高度动态计算每页显示数量
  const itemsPerPage = useViewportBasedPagination(200, 5, 20);

  const [currentPage, setCurrentPage] = useState(1);
  const [scrollPosition, setScrollPosition] = useState(0);

  const tag = searchParams.get('tag') || '';
  const keyword = searchParams.get('keyword') || '';

  // 客户端筛选逻辑
  const filteredFonts = useMemo(() => {
    let filtered = initialFonts;

    // 按标签筛选
    if (tag) {
      filtered = filtered.filter(font =>
        font.tags?.toLowerCase().includes(tag.toLowerCase())
      );
    }

    // 按关键词筛选
    if (keyword) {
      const searchTerm = keyword.toLowerCase();
      filtered = filtered.filter(font =>
        font.name?.toLowerCase().includes(searchTerm) ||
        font.fontFamily?.toLowerCase().includes(searchTerm) ||
        font.description?.toLowerCase().includes(searchTerm) ||
        font.designer?.toLowerCase().includes(searchTerm)
      );
    }

    return filtered;
  }, [initialFonts, tag, keyword]);

  // 分页数据
  const paginatedFonts = useMemo(() => {
    const startIndex = 0;
    const endIndex = currentPage * itemsPerPage;
    return filteredFonts.slice(startIndex, endIndex);
  }, [filteredFonts, currentPage, itemsPerPage]);

  // 是否还有更多数据
  const hasMore = currentPage * itemsPerPage < filteredFonts.length;

  // 加载更多数据
  const loadMore = () => {
    if (hasMore) {
      setCurrentPage(prev => prev + 1);
    }
  };

  // 当筛选条件改变时重置分页
  useEffect(() => {
    setCurrentPage(1);
  }, [tag, keyword]);

  // 监听滚动位置变化
  useEffect(() => {
    // 确保只在客户端执行
    if (typeof window === 'undefined') return undefined;

    const handleScroll = () => {
      setScrollPosition(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 从详情页返回时恢复滚动位置
  useEffect(() => {
    // 确保只在客户端执行
    if (typeof window === 'undefined') return;

    const savedPosition = sessionStorage.getItem('fonts-scroll-position');
    const savedPage = sessionStorage.getItem('fonts-current-page');

    if (savedPosition) {
      setTimeout(() => {
        window.scrollTo(0, parseInt(savedPosition, 10));
        sessionStorage.removeItem('fonts-scroll-position');
      }, 100);
    }

    if (savedPage) {
      setCurrentPage(parseInt(savedPage, 10));
      sessionStorage.removeItem('fonts-current-page');
    }
  }, []);

  // 保存当前状态的函数
  const saveCurrentState = () => {
    // 确保只在客户端执行
    if (typeof window === 'undefined') return;

    sessionStorage.setItem('fonts-scroll-position', scrollPosition.toString());
    sessionStorage.setItem('fonts-current-page', currentPage.toString());
  };

  return (
    <>
      <FloatNavMenu />
      <ClientScrollViewList
        fonts={paginatedFonts}
        hasMore={hasMore}
        onLoadMore={loadMore}
        total={filteredFonts.length}
        onSaveState={saveCurrentState}
      />
      <AffixBag />
    </>
  );
}
