import { alternatesLanguage, defaultLocale, locales } from '@/lib/i18n/locales';
import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/lib/config/site';
import { getHomeSettings } from '@/lib/utils/game-box-settings';
import GameCard from '@/lib/components/game-category/GameCard';
import Link from 'next/link';
import { AppLayout } from '@/lib/components/layout/AppLayout';
import InlineSvg from '@/lib/components/inline-svg';
import ScrollToTop from '@/lib/components/ScrollToTop';
interface Props {
  params: Promise<{ locale: string; page: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale = defaultLocale, page } = await params;
  setRequestLocale(locale);
  const settings = await getHomeSettings(locale);
  const t = await getTranslations({ locale });

  if (!page || page.length === 0) {
    return {
      title: `${t('CategoryPage.categories')} | ${siteConfig.name}`,
      description: t('description'),
      robots: { index: false, follow: true },
      alternates: {
        languages: alternatesLanguage('/c'),
      },
      icons: {
        icon: siteConfig.icon,
        apple: siteConfig.appleIcon,
      },
    };
  }

  const categoryName = page[0];
  const currentPage = page.length > 1 ? parseInt(page[1]) || 1 : 1;
  const category = settings.categories?.find(c => c.path === `/c/${categoryName}`);
  
  if (!category) {
    return {
      title: `${t('CategoryPage.categories')} | ${siteConfig.name}`,
      description: t('description'),
      robots: { index: false, follow: true },
      alternates: {
        languages: alternatesLanguage('/c'),
      },
      icons: {
        icon: siteConfig.icon,
        apple: siteConfig.appleIcon,
      },
    };
  }

  let url = `/c/${categoryName}`;
  if (currentPage > 1) {
    url = `/c/${categoryName}/${currentPage}`;
  }
  const base = siteConfig.domain && !siteConfig.domain.startsWith('https://')
    ? `https://${siteConfig.domain}`
    : siteConfig.domain;
  const canonical = `${base}${locale === defaultLocale ? '' : `/${locale}`}${url}`;

  return {
    title: `${category.name} ${currentPage > 1 ? `- ${t('Page')} ${currentPage}` : ''} | ${siteConfig.name}`,
    description: category.description || t('description'),
    robots: { index: false, follow: true },
    alternates: {
      languages: alternatesLanguage(url),
      canonical,
    },
    icons: {
      icon: siteConfig.icon,
      apple: siteConfig.appleIcon,
    },
  };
}

export async function generateStaticParams() {
  const allParams = [];
  
  // 为每个语言生成根路径参数
  for (const locale of locales) {
    // 添加分类列表页的参数
    allParams.push({ locale, page: [] });
    
    const settings = await getHomeSettings(locale);
    
    // 如果没有分类，直接跳过后续处理
    if (!settings.categories || settings.categories.length === 0) {
      continue;
    }
    
    for (const category of settings.categories) {
      const categoryName = category.path.split('/').pop();
      const totalGames = category.games?.length || 0;
      const totalPages = Math.ceil(totalGames / category.pageSize);
      
      // 生成分类的首页
      allParams.push({ locale, page: [categoryName!] });
      
      // 生成分页页面
      for (let page = 2; page <= totalPages; page++) {
        allParams.push({ locale, page: [categoryName!, page.toString()] });
      }
    }
  }
  return allParams;
}

export default async function Page({ params }: Props) {
  const { locale = defaultLocale, page } = await params;
  setRequestLocale(locale);
  
  const settings = await getHomeSettings(locale);
  const t = await getTranslations({ locale });

  console.log('DEBUG Category Page Params:', { locale, page, categoriesCount: settings.categories?.length });

  if (!page || page.length === 0) {
    return (
      <div className="container mx-auto px-4">
        <h1 className="text-2xl font-bold text-foreground mb-4">{t('CategoryPage.categories')}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {settings.categories?.map((category) => (
            <div key={category.path} className="w-full">
              <h2 className="text-xl font-semibold text-foreground">{category.name}</h2>
              <p className="text-sm text-gray-500">{category.description}</p>
              <Link href={category.path} className="text-primary">
                {t('CategoryPage.viewMore')}
              </Link>
            </div>
          ))}
        </div>
        {(!settings.categories || settings.categories.length === 0) && (
          <p className="text-center text-muted-foreground">{t('CategoryPage.noCategories')}</p>
        )}
      </div>
    );
  }

  const categoryName = page[0];
  const currentPage = page.length > 1 ? parseInt(page[1]) || 1 : 1;
  
  const category = settings.categories?.find(c => c.path === `/c/${categoryName}`);
  
  if (!category) {
    notFound();
  }
  
  const games = category.games || [];
  const totalPages = Math.ceil(games.length / category.pageSize);
  const startIndex = (currentPage - 1) * category.pageSize;
  const endIndex = startIndex + category.pageSize;
  const currentGames = games.slice(startIndex, endIndex);
  const isHorizontal = category.displayStyle === 'horizontal';

  // 添加调试日志
  console.log('DEBUG Category Details:', {
    categoryName,
    categoryPath: `/c/${categoryName}`,
    category,
    gamesCount: games.length,
    currentGamesCount: currentGames.length,
    currentGames: currentGames.map(g => ({ title: g.title, url: g.url, cover: g.cover }))
  });

  const paginationLinks = [];
  for (let i = 1; i <= totalPages; i++) {
    paginationLinks.push({
      page: i,
      url: i === 1 ? `/c/${categoryName}` : `/c/${categoryName}/${i}`,
      isCurrent: i === currentPage
    });
  }

  return (
    <div className="bg-background min-h-screen pt-5 pb-5">
      <AppLayout categories={settings.categories}>
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">{category.name}</h1>
            {category.description && (
              <p className="text-sm text-gray-500 mt-1">{category.description}</p>
            )}
          </div>
        
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {currentGames.map((game) => (
              <GameCard
                key={game.url}
                game={game}
                isHorizontal={isHorizontal}
              />
            ))}
          </div>
        
          {/* 分页导航 */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8 gap-2">
              {paginationLinks.map((link) => (
                <Link
                  key={link.page}
                  href={link.url}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    link.isCurrent
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-default-100 hover:bg-default-200'
                  }`}
                >
                  {link.page}
                </Link>
              ))}
            </div>
          )}
        </div>
        <ScrollToTop />
      </AppLayout>
    </div>
  );
}
