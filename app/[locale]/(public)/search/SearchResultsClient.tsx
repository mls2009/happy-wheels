'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import GameCard from '@/lib/components/game-category/GameCard';

type SearchItem = {
  title: string;
  url: string;
  cover?: string;
};

type SearchLabels = {
  search: string;
  previous: string;
  next: string;
};

type SearchResultsClientProps = {
  items: SearchItem[];
  labels: SearchLabels;
};

const pageSize = 12;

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
    const escaped = keyword.replace(/[.*+?^${}()|[]\]/g, '\$&');
    const re = new RegExp(`(${escaped})`, 'ig');
    return escapeHtml(text).replace(re, '<mark>$1</mark>');
  } catch {
    return escapeHtml(text);
  }
}

export default function SearchResultsClient({ items, labels }: SearchResultsClientProps) {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const page = searchParams.get('page') || '1';
  const query = q.toLowerCase().trim();

  const filteredItems = useMemo(() => {
    return items.filter((item) =>
      query ? item.title.toLowerCase().includes(query) || item.url.toLowerCase().includes(query) : true
    );
  }, [items, query]);

  const currentPage = Math.max(1, Number.isNaN(Number(page)) ? 1 : parseInt(page, 10));
  const total = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  const visibleItems = filteredItems.slice(start, start + pageSize);
  const base = `?q=${encodeURIComponent(q)}`;
  const pager = {
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
    prevHref: `${base}&page=${safePage - 1}`,
    nextHref: `${base}&page=${safePage + 1}`,
  };

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-2xl font-bold mb-2">{labels.search} {q ? `"${q}"` : ''}</h1>
      <p className="text-sm text-gray-500 mb-6">{total} result(s)</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {visibleItems.map((game) => (
          <GameCard
            key={game.url}
            game={{ title: game.title, url: game.url, cover: game.cover || '/favicon.ico' }}
            titleHtml={highlight(game.title, query)}
            isHorizontal={true}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <a
            className={`px-3 py-1 rounded border border-border ${pager.hasPrev ? 'hover:bg-hover' : 'opacity-40 cursor-not-allowed'}`}
            aria-disabled={!pager.hasPrev}
            href={pager.hasPrev ? pager.prevHref : undefined}
          >
            {labels.previous}
          </a>
          <span className="text-sm text-muted-foreground">
            {safePage} / {totalPages}
          </span>
          <a
            className={`px-3 py-1 rounded border border-border ${pager.hasNext ? 'hover:bg-hover' : 'opacity-40 cursor-not-allowed'}`}
            aria-disabled={!pager.hasNext}
            href={pager.hasNext ? pager.nextHref : undefined}
          >
            {labels.next}
          </a>
        </div>
      )}
    </div>
  );
}
