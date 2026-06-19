import { defaultLocale, locales } from '@/lib/i18n/locales';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AppLayout } from '@/lib/components/layout/AppLayout';
import { getHomeSettings } from '@/lib/utils/game-box-settings';
import { Metadata } from 'next';
import ScrollToTop from '@/lib/components/ScrollToTop';
import { Suspense } from 'react';
import SearchResultsClient from './SearchResultsClient';

interface Props {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale = defaultLocale } = await params;
  const { siteConfig } = await import('@/lib/config/site');
  const base = siteConfig.domain && !siteConfig.domain.startsWith('https://')
    ? `https://${siteConfig.domain}`
    : siteConfig.domain;
  const canonical = `${base}${locale === defaultLocale ? '' : `/${locale}`}/search`;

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

export default async function Page({ params }: Props) {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const settings = await getHomeSettings(locale);

  const map = new Map<string, { title: string; url: string; cover?: string }>();
  for (const cat of settings.categories || []) {
    for (const item of cat.games || []) {
      if (!map.has(item.url)) {
        map.set(item.url, {
          title: item.title || item.url.split('/').pop() || item.url,
          url: item.url,
          cover: item.cover,
        });
      }
    }
  }

  const items = Array.from(map.values());
  const labels = {
    search: t('Common.search'),
    previous: t('Common.previous', { default: 'Previous' }),
    next: t('Common.next', { default: 'Next' }),
  };

  return (
    <div className="bg-background text-foreground min-h-screen pt-5 pb-5">
      <AppLayout categories={settings.categories}>
        <Suspense fallback={<div className="container mx-auto px-4" />}>
          <SearchResultsClient items={items} labels={labels} />
        </Suspense>
      </AppLayout>
      <ScrollToTop />
    </div>
  );
}
