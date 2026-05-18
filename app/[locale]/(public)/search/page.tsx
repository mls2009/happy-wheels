import { defaultLocale } from '@/lib/i18n/locales';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AppLayout } from '@/lib/components/layout/AppLayout';
import { getHomeSettings } from '@/lib/utils/game-box-settings';
import GameCard from '@/lib/components/game-category/GameCard';
import { Metadata } from 'next';
import ScrollToTop from '@/lib/components/ScrollToTop';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale = defaultLocale } = await params;
  const { q = '', page = '1' } = await searchParams;
  const { siteConfig } = await import('@/lib/config/site');
  const base = siteConfig.domain && !siteConfig.domain.startsWith('https://')
    ? `https://${siteConfig.domain}`
    : siteConfig.domain;
  const canonical = `${base}${locale === defaultLocale ? '' : `/${locale}`}/search`;
  
  if (q) {
    return {
      title: `Search "${q}" - Page ${page} | Sprunki Retake`,
      description: `Search results for "${q}". Find and discover games matching your search criteria.`,
      keywords: `${q}, games, search, online games, free games`,
      robots: { index: false, follow: true },
      alternates: { canonical },
      openGraph: {
        title: `Search "${q}"`,
        description: `Find games matching "${q}"`,
        type: 'website',
      },
    };
  }
  
  return {
    title: 'Search Games | Sprunki Retake',
    description: 'Search and discover amazing games. Find your next favorite game.',
    keywords: 'games, search, discover, online games, free games',
    robots: { index: false, follow: true },
    alternates: { canonical },
    openGraph: {
      title: 'Search Games',
      description: 'Discover amazing games',
      type: 'website',
    },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { locale = defaultLocale } = await params;
  const { q = '', page = '1' } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });

  const settings = await getHomeSettings(locale);

  // 直接读取 settings 并在服务端做一次简单的模糊匹配
  const map = new Map<string, { title: string; url: string; cover?: string }>();
  for (const cat of settings.categories || []) {
    for (const it of cat.games || []) {
      if (!map.has(it.url)) {
        map.set(it.url, { title: it.title || it.url.split('/').pop() || it.url, url: it.url, cover: it.cover });
      }
    }
  }

  const query = (q || '').toLowerCase().trim();
  const allItems = Array.from(map.values()).filter(it => query ? (it.title.toLowerCase().includes(query) || it.url.toLowerCase().includes(query)) : true);

  // 分页 - 固定每页的列数和排数，计算最大游戏数量
  // 每页固定：2排，列数根据设备类型固定
  const getPageSize = () => {
    // 每页固定2排，列数根据设备类型：
    // 移动端：2列 × 2排 = 4个游戏
    // 平板：3列 × 2排 = 6个游戏  
    // 桌面：4列 × 2排 = 8个游戏
    // 大屏：5列 × 2排 = 10个游戏
    // 超大屏：6列 × 2排 = 12个游戏
    
    // 为了适应所有设备，我们使用最大的可能值
    // 超大屏6列 × 2排 = 12个游戏
    return 12;
  };
  
  const pageSize = getPageSize();
  const currentPage = Math.max(1, Number.isNaN(Number(page)) ? 1 : parseInt(page as string, 10));
  const total = allItems.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  const items = allItems.slice(start, start + pageSize);

  // 关键词高亮（仅在标题中）
  function escapeHtml(s: string) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function highlight(text: string, keyword: string) {
    if (!keyword) return escapeHtml(text);
    try {
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(${escaped})`, 'ig');
      return escapeHtml(text).replace(re, '<mark>$1</mark>');
    } catch {
      return escapeHtml(text);
    }
  }

  // 构造分页链接
  const base = `/${locale}/search?q=${encodeURIComponent(q)}`;
  const pager = {
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
    prevHref: `${base}&page=${safePage - 1}`,
    nextHref: `${base}&page=${safePage + 1}`,
  };

  return (
    <div className="bg-background text-foreground min-h-screen pt-5 pb-5">
      <AppLayout categories={settings.categories}>
        <div className="container mx-auto px-4">
          <h1 className="text-2xl font-bold mb-2">{t('Common.search')} {q ? `"${q}"` : ''}</h1>
          <p className="text-sm text-gray-500 mb-6">{total} result(s)</p>

          {/* 响应式网格：每页2排，列数根据设备自动调整 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {items.map((game) => (
              <GameCard
                key={game.url}
                game={{ title: game.title, url: game.url, cover: game.cover || '/favicon.ico' }}
                titleHtml={highlight(game.title, query)}
                isHorizontal={true}
              />
            ))}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-6">
              <a
                className={`px-3 py-1 rounded border border-border ${pager.hasPrev ? 'hover:bg-hover' : 'opacity-40 cursor-not-allowed'}`}
                aria-disabled={!pager.hasPrev}
                href={pager.hasPrev ? pager.prevHref : undefined}
              >
                {t('Common.previous', { default: 'Previous' })}
              </a>
              <span className="text-sm text-muted-foreground">
                {safePage} / {totalPages}
              </span>
              <a
                className={`px-3 py-1 rounded border border-border ${pager.hasNext ? 'hover:bg-hover' : 'opacity-40 cursor-not-allowed'}`}
                aria-disabled={!pager.hasNext}
                href={pager.hasNext ? pager.nextHref : undefined}
              >
                {t('Common.next', { default: 'Next' })}
              </a>
            </div>
          )}
        </div>
      </AppLayout>
      <ScrollToTop />
    </div>
  );
} 