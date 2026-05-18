import { alternatesLanguage, defaultLocale, locales } from '@/lib/i18n/locales';
import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import dynamic from 'next/dynamic';
// 保留关键的同步导入
import FAQs from '@/app/[locale]/(public)/views/FAQs';
import Features from '@/app/[locale]/(public)/views/Features';
import IframeSection from '@/app/[locale]/(public)/views/IframeSection';
import IframeActions from '@/app/[locale]/(public)/views/IframeActions';
import SectionWrapper from '@/app/[locale]/(public)/views/SectionWrapper';
import {siteConfig} from '@/lib/config/site';
import { SiteConfig} from '@/lib/types';
import CustomizeFeatures from '@/app/[locale]/(public)/views/CustomizeFeatures';
import { getFeaturesContent } from '@/lib/config/features-content';

// 非关键组件使用动态导入
const Comments = dynamic(() => import('@/app/[locale]/(public)/views/Comments'), { 
  loading: () => <div className="h-32 animate-pulse bg-card rounded"></div>
});
const Recommendation = dynamic(() => import('@/app/[locale]/(public)/views/Recommendation'), {
  loading: () => <div className="h-48 animate-pulse bg-card rounded"></div>
});
const RelatedVideo = dynamic(() => import('@/app/[locale]/(public)/views/RelatedVideo'), {
  loading: () => <div className="h-32 animate-pulse bg-card rounded"></div>
});
const DownloadGame = dynamic(() => import('@/app/[locale]/(public)/views/DownloadGame'));
const GameRecommendationCard = dynamic(() => import('@/app/[locale]/(public)/views/GameRecommendationCard'), {
  loading: () => <div className="w-full h-96 animate-pulse bg-card rounded"></div>
});
import { AppLayout } from '@/lib/components/layout/AppLayout';
import { getHomeSettings } from '@/lib/utils/game-box-settings';
import IframeTopSlot from '@/lib/components/slot/iframe-top-slot';
import IframeBottomSlot from '@/lib/components/slot/iframe-bottom-slot';
import { getCompleteLocales } from '@/lib/utils/content-completeness';
import ScrollToTop from '@/lib/components/ScrollToTop';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateStaticParams() {
  // 只生成有完整内容的语言版本
  const completeLocales = await getCompleteLocales();
  
  console.log(`🏠 生成主页面: ${completeLocales.join(', ')}`);
  
  return completeLocales.map((locale) => ({ locale }));
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  
  const base = siteConfig.domain && !siteConfig.domain.startsWith('https://')
    ? `https://${siteConfig.domain}`
    : siteConfig.domain;
  const canonical = base ? `${base}${locale === defaultLocale ? '/' : `/${locale}/`}` : undefined;
  
  const title = `${t('title')}`;
  const description = t('description');
  const logoUrl = base ? `${base}${siteConfig.icon}` : undefined;
  
  // 生成组织结构化数据
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name || title,
    url: base,
    ...(logoUrl && { logo: logoUrl }),
    description: description,
    sameAs: []
  };
  
  // 网站结构化数据
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: title,
    url: canonical,
    description: description,
    inLanguage: locale,
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name || title,
      url: base
    }
  };
  
  return {
    title,
    description,
    robots: 'index, follow',
    alternates: {
      languages: alternatesLanguage(''),
      ...(canonical && { canonical }),
    },
    icons: {
      icon: siteConfig.icon,
      apple: siteConfig.appleIcon,
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonical,
      siteName: title,
      locale: locale.replace('-', '_'),
      ...(logoUrl && { 
        images: [{
          url: logoUrl,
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
      site: `@${siteConfig.name?.replace(/\s+/g, '') || 'gamesite'}`,
      ...(logoUrl && { images: [logoUrl] })
    },
    other: {
      'script:ld+json:organization': JSON.stringify(organizationSchema),
      'script:ld+json:website': JSON.stringify(websiteSchema)
    }
  };
}

export default async function Page({ params }: Props) {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const siteConfig2 = siteConfig as unknown as SiteConfig
  const pageName = siteConfig2.pageName;
  let features2ContentResult = null;
  
  // 首页自定义特征逻辑：当pageName为undefined时，读取首页的features文件
  if(siteConfig2.customizeFeatures){
    features2ContentResult = getFeaturesContent(locale);
    if (features2ContentResult) {
      console.log(`首页自定义特征文件读取成功: ${locale}.mdx`);
    } else {
      console.log(`首页自定义特征文件不存在或读取失败: ${locale}.mdx`);
    }
  }

  // 调试信息
  console.log('首页配置信息:', {
    customizeFeatures: siteConfig2.customizeFeatures,
    pageName: pageName,
    features2ContentResult: features2ContentResult ? '存在' : '不存在',
    locale: locale
  });

  const PageContent = () => (
    <div className="bg-background pt-5 pb-5">
      <div className="container mx-auto">
        <div className="flex flex-col lg:flex-row">
          {/* 左侧主要内容区域 */}
          <div className="flex-1 min-w-0">
             <IframeTopSlot/>
              <IframeSection pageName={null} />
              {/* 游戏控制按钮区域 - 在游戏区域下方单独开辟区域 */}
              <div className="flex justify-center mt-4 mb-4">
                <IframeActions pageName={null} />
              </div>
              <IframeBottomSlot/>
            <div>
              <SectionWrapper className="max-full">
                {siteConfig2.customizeFeatures && features2ContentResult ? <CustomizeFeatures content={features2ContentResult} /> : <Features pageName={null} />}
                <FAQs locale={locale} pageName={null} />
                <RelatedVideo pageName={null} siteConfig={siteConfig2} />
                <Comments pageName={null} siteConfig={siteConfig2} />
              </SectionWrapper>
            </div>
            <Recommendation locale={locale} />
            <DownloadGame pageName={null} siteConfig={siteConfig2} />
          </div>
          
          {/* 右侧推荐卡片 - 移动端隐藏 */}
          <GameRecommendationCard locale={locale} />
        </div>
      </div>
    </div>
  );

  if (siteConfig.templateType === 'game-box') {
    const settings = await getHomeSettings(locale);
    return (
      <AppLayout categories={settings.categories}>
        <PageContent />
      </AppLayout>
    );
  }

  return (
    <>
      <PageContent />
      <ScrollToTop />
    </>
  );
}
