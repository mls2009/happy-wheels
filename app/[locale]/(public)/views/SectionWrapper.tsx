"use client";

import { cn } from '@/lib/utils';
import { PropsWithChildren, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

type Props = PropsWithChildren<{
  className?: string;
  collapsible?: boolean;
  collapsedHeight?: number;
}>;

export default function SectionWrapper({ className, children, collapsible = true, collapsedHeight = 560 }: Props) {
  const t = useTranslations('Common');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const toggleContainerRef = useRef<HTMLDivElement | null>(null);
  const [overlayTop, setOverlayTop] = useState<number | null>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const check = () => {
      setIsOverflowing(el.scrollHeight > collapsedHeight + 16);
    };
    check();
    const ro = new ResizeObserver(() => check());
    ro.observe(el);
    return () => ro.disconnect();
  }, [collapsedHeight]);

  const showToggle = useMemo(() => collapsible && isOverflowing, [collapsible, isOverflowing]);

  // 计算可点击覆盖层的起始位置（按钮文本的下边缘），相对整个 Section 容器
  useEffect(() => {
    const root = containerRef.current;
    const btn = buttonRef.current;
    if (!root || !btn) return;
    const rootRect = root.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setOverlayTop(btnRect.bottom - rootRect.top);
  }, [showToggle, isCollapsed]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'bg-section-background text-foreground p-4 md:p-8 w-full mx-auto rounded-lg border border-section-border [box-shadow:var(--shadow-section)] backdrop-blur-[2px] relative',
        className,
      )}
    >
      <div
        ref={contentRef}
        style={showToggle && isCollapsed ? { maxHeight: `${collapsedHeight}px`, overflow: 'hidden' } : undefined}
      >
        {children}
      </div>

      {showToggle && isCollapsed && (
        <div className="pointer-events-none absolute left-0 right-0 bottom-[64px] h-24 bg-gradient-to-t from-section-background to-transparent rounded-b-lg" />
      )}

      {showToggle && (
        <div ref={toggleContainerRef} className="mt-4 flex justify-center relative">
          <button
            type="button"
            onClick={() => setIsCollapsed(v => !v)}
            ref={buttonRef}
            className="inline-flex items-center gap-1 px-0 py-0 bg-transparent text-foreground cursor-pointer select-none"
            aria-expanded={!isCollapsed}
          >
            <span>{isCollapsed ? t('showMore') : t('showLess')}</span>
            {isCollapsed ? (
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06-.02L10 10.06l3.71-2.87a.75.75 0 111.06 1.18l-4.24 3.28a.75.75 0 01-1.06 0L5.21 8.37a.75.75 0 01.02-1.16z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M14.77 12.79a.75.75 0 01-1.06.02L10 9.94l-3.71 2.87a.75.75 0 11-1.06-1.18l4.24-3.28a.75.75 0 011.06 0l4.24 3.28c.33.26.39.74.02 1.16z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        </div>
      )}
      {showToggle && isCollapsed && overlayTop !== null && (
        <button
          type="button"
          className="absolute left-0 right-0 bottom-0 z-10 block h-auto w-full bg-transparent"
          style={{ top: overlayTop, height: `calc(100% - ${overlayTop}px)` }}
          onClick={() => setIsCollapsed(v => !v)}
          aria-hidden
          tabIndex={-1}
        />
      )}
    </div>
  );
}
