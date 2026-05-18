'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import { GameCategory } from '@/lib/types';

interface GameTagsProps {
  categories: GameCategory[];
}

export default function GameTags({ categories }: GameTagsProps) {
  const locale = useLocale();

  return (
    <div className="mt-8 pt-6 border-t border-border">
      <h3 className="text-lg font-semibold mb-4 text-foreground">
        {locale === 'zh-CN' ? '游戏分类' : 'Game Categories'}
      </h3>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/${locale}${category.path}`}
            className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105"
            style={{
              backgroundColor: category.backgroundColor || '#f3f4f6',
              color: '#374151'
            }}
          >
            {category.icon && (
              <img 
                src={category.icon} 
                alt={category.name}
                className="w-4 h-4 mr-2"
              />
            )}
            {category.name}
          </Link>
        ))}
      </div>
    </div>
  );
} 