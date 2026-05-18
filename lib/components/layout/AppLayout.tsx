'use client';

import { ReactNode, useEffect, useState } from 'react';
import { CategorySidebar } from '../sidebar/CategorySidebar';
import { GameCategory } from '@/lib/types';
import { useSidebar } from '@/lib/context/SidebarContext';
import { cn } from '@/lib/utils';
import ScrollToTop from '../ScrollToTop';

interface AppLayoutProps {
  children: ReactNode;
  categories: GameCategory[];
}

export function AppLayout({ children, categories }: AppLayoutProps) {
  const { isExpanded, setIsExpanded, isMobileExpanded, setIsMobileExpanded, setIsGameBox } = useSidebar();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // 有此Layout時，就設定isGameBox為true
    setIsGameBox(true)
    // 桌面端不再使用侧边栏，移动端默认关闭
    setIsExpanded(false);  // 桌面端侧边栏始终关闭
    setIsMobileExpanded(false);

    // 添加窗口大小变化监听器
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      // 切换到桌面端时关闭移动端侧边栏
      if (!isMobile) {
        setIsMobileExpanded(false);
      }
    };

    window.addEventListener('resize', handleResize);

    // 清理监听器
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [setIsGameBox, setIsExpanded, setIsMobileExpanded])

  // 防止Hydration错误，确保客户端渲染
  if (!isClient) {
    return (
      <div className="relative bg-background min-h-screen">
        <div className="p-4 md:p-10">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-background min-h-screen">
      {/* Sidebar - 只在移动端显示 */}
      <div className="md:hidden">
        <CategorySidebar 
          categories={categories} 
          isExpanded={false}
          isMobileExpanded={isMobileExpanded}
          onToggle={() => {
            setIsMobileExpanded(!isMobileExpanded);
          }}
        />
      </div>

      {/* Main Content - 桌面端不再需要左边距 */}
      <div className={cn(
        "transition-all duration-300",
        // 桌面端无边距，移动端保持原有逻辑
        'ml-0'
      )}>
        <main className="p-4 md:p-10">
          {children}
        </main>
      </div>

      {/* 回到顶部按钮 */}
      <ScrollToTop />
    </div>
  );
}
