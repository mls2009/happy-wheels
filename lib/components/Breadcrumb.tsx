'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import { ChevronRight, Home } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BreadcrumbProps {
  categoryName: string;
  gameTitle: string;
}

interface CategoryConfig {
  name: string;
  path: string;
}

// 将游戏slug转换为显示名称
function formatGameTitle(slug: string): string {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// 根据分类名称获取实际的分类路径
function getCategoryPath(categoryName: string, categories: CategoryConfig[]): string {
  // 首先尝试从配置中查找精确匹配
  const category = categories.find(cat => cat.name === categoryName);
  if (category) {
    return category.path;
  }
  
  // 如果没找到，使用默认的路径生成逻辑
  return `/c/${categoryName.toLowerCase().replace(/\s+/g, '-')}`;
}

export default function Breadcrumb({ categoryName, gameTitle }: BreadcrumbProps) {
  const locale = useLocale();
  const [categories, setCategories] = useState<CategoryConfig[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`/api/categories?locale=${locale}`);
        const data = await response.json();
        setCategories(data.categories || []);
      } catch (error) {
        console.error('Failed to fetch categories for breadcrumb:', error);
        setCategories([]);
      }
    };

    fetchCategories();
  }, [locale]);

  const categoryPath = getCategoryPath(categoryName, categories);

  return (
    <nav className="flex items-center space-x-2 text-sm mb-4">
      <Link 
        href={`/${locale}`}
        className="flex items-center text-primary hover:text-primary/80 transition-colors"
      >
        <Home className="w-4 h-4 mr-1" />
        {locale === 'zh-CN' ? '首页' : 'Home'}
      </Link>
      
      <ChevronRight className="w-4 h-4 text-primary/60" />
      
      <Link 
        href={`/${locale}${categoryPath}`}
        className="text-primary hover:text-primary/80 transition-colors"
      >
        {categoryName}
      </Link>
      
      <ChevronRight className="w-4 h-4 text-primary/60" />
      
      <span className="text-foreground font-medium">
        {gameTitle}
      </span>
    </nav>
  );
} 