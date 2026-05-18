import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { alternatesLanguage, defaultLocale } from '@/lib/i18n/locales';
import { siteConfig as mainConfig } from '@/lib/config/site';
import { SiteConfig } from '@/lib/types';
import { existsSync } from 'fs';
import path from 'path';

/**
 * 检测游戏截图的实际格式
 * @param pageName 游戏名称
 * @returns 游戏截图的文件扩展名（包括点号，如 '.png' 或 '.webp'）
 */
function detectScreenshotFormat(pageName: string | null | undefined): string {
  if (!pageName) {
    return '.png'; // 默认格式
  }
  
  const publicPath = path.join(process.cwd(), 'public', 'games', pageName);
  const supportedFormats = ['.webp', '.png', '.jpg', '.jpeg'];
  
  for (const format of supportedFormats) {
    const filePath = path.join(publicPath, `screenshot${format}`);
    if (existsSync(filePath)) {
      return format;
    }
  }
  
  // 如果没有找到任何格式，默认返回 .png
  return '.png';
}

/**
 * 为游戏页面生成通用的元数据，包括canonical标签、Open Graph、Twitter Cards和结构化数据
 */
export async function generateGameMetadata({
  locale,
  siteConfig,
  gameConfig,
}: {
  locale: string;
  siteConfig: SiteConfig;
  gameConfig?: {
    name: string;
    categories?: string[];
    createdTime?: string;
    updatedTime?: string;
  };
}): Promise<Metadata> {
  const t = await getTranslations({ locale });
  const pageName = siteConfig.pageName;
  const pagePath = siteConfig.pagePath || "";

  // 生成canonical URL
  const base = mainConfig.domain && !mainConfig.domain.startsWith('https://')
    ? `https://${mainConfig.domain}`
    : mainConfig.domain;
  const canonical = base ? `${base}${locale === defaultLocale ? '' : `/${locale}`}${pagePath}` : undefined;

  const title = `${t(`${pageName}.title`)}`;
  const description = t(`${pageName}.description`);
  
  // 游戏截图URL（动态检测实际图片格式）
  const screenshotFormat = detectScreenshotFormat(pageName);
  const gameImageUrl = canonical ? `${canonical.replace(pagePath, '')}/games/${pageName}/screenshot${screenshotFormat}` : undefined;
  
  // 生成结构化数据
  const structuredData = gameConfig ? {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: title,
    description: description,
    url: canonical,
    ...(gameImageUrl && { image: gameImageUrl }),
    gameLocation: canonical,
    operatingSystem: 'Web Browser',
    applicationCategory: 'Game',
    ...(gameConfig.categories && { genre: gameConfig.categories }),
    ...(gameConfig.createdTime && { datePublished: gameConfig.createdTime }),
    ...(gameConfig.updatedTime && { dateModified: gameConfig.updatedTime }),
    publisher: {
      '@type': 'Organization',
      name: mainConfig.name || 'Game Site',
      url: base
    }
  } : undefined;

  return {
    title,
    description,
    robots: 'index, follow',
    alternates: {
      languages: alternatesLanguage(pagePath),
      ...(canonical && { canonical }),
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonical,
      siteName: mainConfig.name || 'Game Site',
      locale: locale.replace('-', '_'),
      ...(gameImageUrl && { 
        images: [{
          url: gameImageUrl,
          width: 1200,
          height: 630,
          alt: title
        }]
      })
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      site: `@${mainConfig.name?.replace(/\s+/g, '') || 'gamesite'}`,
      ...(gameImageUrl && { images: [gameImageUrl] })
    },
    other: {
      ...(structuredData && {
        'script:ld+json': JSON.stringify(structuredData)
      })
    }
  };
}