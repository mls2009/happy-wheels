'use client';
import { GameCategory } from '@/lib/types';
import {Link} from '@/lib/i18n/navigation'
import { ScrollShadow } from '@nextui-org/scroll-shadow';
import { IconCategory, IconChevronLeft } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import InlineSvg from '@/lib/components/inline-svg';
import GameSearch from '@/lib/components/search/GameSearch';
import { useTranslations } from 'next-intl';

interface CategorySidebarProps {
  categories: GameCategory[];
  isExpanded: boolean;
  onToggle: () => void;
  isMobileExpanded: boolean;
}

export function CategorySidebar({ categories, isExpanded, onToggle, isMobileExpanded }: CategorySidebarProps) {
  const pathname = usePathname();
  const t = useTranslations();

  // 添加点击外部区域关闭侧边栏的功能
  useEffect(() => {
    const shouldHandleClickOutside = isMobileExpanded || (isExpanded && window.innerWidth >= 768);
    
    if (!shouldHandleClickOutside) return;

    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.querySelector('[data-sidebar]');
      if (sidebar && !sidebar.contains(event.target as Node)) {
        onToggle();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isExpanded, isMobileExpanded, onToggle]);

  // 添加滚动禁用功能，当侧边栏展开时禁用外部区域的滚动
  useEffect(() => {
    const shouldDisableScroll = isExpanded || isMobileExpanded;
    
    if (shouldDisableScroll) {
      // 禁用body滚动
      document.body.style.overflow = 'hidden';
      // 禁用主内容区域的滚动
      const mainContent = document.querySelector('main');
      if (mainContent) {
        (mainContent as HTMLElement).style.overflow = 'hidden';
      }
      
      // 禁用触摸滚动（移动端）
      const preventTouchScroll = (e: TouchEvent) => {
        e.preventDefault();
      };
      
      document.addEventListener('touchmove', preventTouchScroll, { passive: false });
      
      return () => {
        document.body.style.overflow = '';
        const mainContent = document.querySelector('main');
        if (mainContent) {
          (mainContent as HTMLElement).style.overflow = '';
        }
        document.removeEventListener('touchmove', preventTouchScroll);
      };
    } else {
      // 恢复body滚动
      document.body.style.overflow = '';
      // 恢复主内容区域的滚动
      const mainContent = document.querySelector('main');
      if (mainContent) {
        (mainContent as HTMLElement).style.overflow = '';
      }
    }

    // 清理函数
    return () => {
      document.body.style.overflow = '';
      const mainContent = document.querySelector('main');
      if (mainContent) {
        (mainContent as HTMLElement).style.overflow = '';
      }
    };
  }, [isExpanded, isMobileExpanded]);

  return (
    <>
      {/* 侧边栏 */}
      <div 
        data-sidebar
        className={cn(
          "fixed left-0 top-16 h-[calc(100vh-4rem)] bg-navbar backdrop-blur-xl z-50 transition-all duration-300 border-r border-t border-border overflow-visible",
          "transform",
          isExpanded || isMobileExpanded ? "w-[240px] translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
          !isExpanded && !isMobileExpanded && "md:w-[72px]"
        )}
      >
        <ScrollShadow className="h-full overflow-hidden">
          <div className="flex flex-col p-4 space-y-2">
            {/* Toggle Button */}
            <button
              aria-label='Toggle Sidebar'
              onClick={onToggle}
              className={cn(
                "absolute right-[-16px] top-3 bg-navbar text-navbar-muted border border-border rounded-full p-1.5 hover:bg-hover transition-colors z-50",
                "hidden md:block",
                isMobileExpanded && "block md:block"
              )}
            >
              <IconChevronLeft 
                className={cn(
                  "w-4 h-4 transition-transform duration-300",
                  !isExpanded && !isMobileExpanded && "rotate-180"
                )} 
              />
            </button>

            {/* 搜索框 - 只在移动端展开时显示 */}
            {isMobileExpanded && (
              <div className="mb-4 w-full px-2">
                <GameSearch placeholder={t('Common.search') as any || 'Search games...'} mobile={true} />
              </div>
            )}

            {/* Categories */}
            {categories.map((category) => (
              <Link
                key={category.name}
                href={category.path}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-navbar-muted transition-all hover:text-navbar-foreground whitespace-nowrap',
                  pathname === category.path ? 'bg-hover text-navbar-foreground' : ''
                )}
              >
                <span className="shrink-0 text-navbar-foreground/80">
                  {category.icon ? (
                    <InlineSvg src={category.icon} className="w-6 h-6" title={category.name} />
                  ) : (
                    <IconCategory size={24} />
                  )}
                </span>
                <span
                  className={cn(
                    "transition-all duration-300 font-medium noto-sans-hk-bold overflow-hidden",
                    (!isExpanded && !isMobileExpanded) ? "w-0 opacity-0" : "w-auto opacity-100"
                  )}
                >
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </ScrollShadow>
      </div>

      {/* 移动端展开按钮 - 只在收起时显示 */}
      {!isMobileExpanded && (
        <button
          aria-label='Toggle Mobile Sidebar'
          onClick={onToggle}
          className="md:hidden fixed left-4 bottom-4 z-50 bg-navbar text-navbar-muted border border-border rounded-full p-3 hover:bg-hover transition-all duration-300"
        >
          <IconCategory className="w-6 h-6" />
        </button>
      )}
    </>
  );
}
