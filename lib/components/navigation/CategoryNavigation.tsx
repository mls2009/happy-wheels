'use client';

import { useState, useEffect } from 'react';
import { GameCategory } from '@/lib/types';
import { Link } from '@/lib/i18n/navigation';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import InlineSvg from '@/lib/components/inline-svg';
import { IconCategory } from '@tabler/icons-react';

interface CategoryNavigationProps {
  className?: string;
}

export function CategoryNavigation({ className }: CategoryNavigationProps) {
  const [categories, setCategories] = useState<GameCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const locale = useLocale();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`/api/categories?locale=${locale}`);
        const data = await response.json();
        setCategories(data.categories || []);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [locale]);

  if (loading) {
    return null; // 或者显示skeleton
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {categories.slice(0, 6).map((category) => (
        <Link
          key={category.name}
          href={category.path}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-navbar-muted transition-colors hover:text-navbar-foreground hover:bg-hover whitespace-nowrap',
            pathname === category.path ? 'bg-hover text-navbar-foreground' : ''
          )}
        >
          <span className="shrink-0 text-navbar-foreground/80">
            {category.icon ? (
              <InlineSvg src={category.icon} className="w-4 h-4" title={category.name} />
            ) : (
              <IconCategory size={16} />
            )}
          </span>
          <span className="font-medium">
            {category.name}
          </span>
        </Link>
      ))}
    </div>
  );
}