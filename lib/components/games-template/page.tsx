import { alternatesLanguage, defaultLocale, locales } from '@/lib/i18n/locales';
import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Comments from '@/app/[locale]/(public)/views/Comments';
import FAQs from '@/app/[locale]/(public)/views/FAQs';
import Features from '@/app/[locale]/(public)/views/Features';
import IframeSection from '@/app/[locale]/(public)/views/IframeSection';
import Recommendation from '@/app/[locale]/(public)/views/Recommendation';
import RelatedVideo from '@/app/[locale]/(public)/views/RelatedVideo';
import SectionWrapper from '@/app/[locale]/(public)/views/SectionWrapper';
import DownloadGame from '@/app/[locale]/(public)/views/DownloadGame';
import {siteConfig as mainConfig} from '@/lib/config/site';
import siteConfig from './config/config.json';
import { SiteConfig} from '@/lib/types';
import GameRecommendationCard from '@/app/[locale]/(public)/views/GameRecommendationCard';
import CustomizeFeatures from '@/app/[locale]/(public)/views/CustomizeFeatures';
import IframeActions from '@/app/[locale]/(public)/views/IframeActions';
import { AppLayout } from '@/lib/components/layout/AppLayout';
import { getHomeSettings } from '@/lib/utils/game-box-settings';
import matter from 'gray-matter';
import IframeTopSlot from '@/lib/components/slot/iframe-top-slot';
import IframeBottomSlot from '@/lib/components/slot/iframe-bottom-slot';
import { getCompleteLocales } from '@/lib/utils/content-completeness';
import ScrollToTop from '@/lib/components/ScrollToTop';
import Breadcrumb from '@/lib/components/Breadcrumb';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateStaticParams() {
  // 只生成有完整内容的语言版本
  const completeLocales = await getCompleteLocales();
  
  console.log(`🎯 生成游戏页面: ${completeLocales.join(', ')}`);
  console.log(`❌ 跳过不完整语言: ${locales.filter(l => !completeLocales.includes(l)).join(', ')}`);
  
  return completeLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const siteConfig2 = siteConfig as unknown as SiteConfig
  const pageName = siteConfig2.pageName;
  const pagePath = siteConfig2.pagePath||"";
  return {
    title: `${t(`${pageName}.title`)}`,
    description: t(`${pageName}.description`),
    alternates: {
      languages: alternatesLanguage(pagePath),
    }
  };
}

export default async function Page({ params }: Props) {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const siteConfig2 = siteConfig as unknown as SiteConfig
  const pageName = siteConfig2.pageName;
  let features2ContentResult = null;
  if(siteConfig2.customizeFeatures){
    try {
      const Content = (await import(`!!raw-loader!./config/features/${locale}.mdx`)).default;
      const { content } = matter(Content);
      features2ContentResult = content;
    } catch (error) {
      console.error(`features2 section can not find ${locale}.mdx`, error);
    }
  }

  const PageContent = () => (
    <div className="bg-background pt-5 pb-5">
      <div className="container mx-auto">
        
        <div className="flex flex-col lg:flex-row">
          {/* 左侧主要内容区域 */}
          <div className="flex-1 min-w-0">
            {/* 面包屑导航 - 放在游戏内容区域左上角 */}
            {siteConfig2.categories && siteConfig2.categories.length > 0 && pageName && (
              <Breadcrumb
                categoryName={siteConfig2.categories.find(cat => cat !== 'Featured Games') || siteConfig2.categories[0]}
                gameTitle={pageName}
              />
            )}
            <IframeTopSlot/>
            <IframeSection pageName={pageName} />
            {/* 游戏控制按钮区域 - 在游戏区域下方单独开辟区域 */}
            <div className="flex justify-center mt-4 mb-4">
              <IframeActions pageName={pageName} />
            </div>
            <IframeBottomSlot/>
            <div className="">
              <SectionWrapper className="max-full">
                {siteConfig2.customizeFeatures && features2ContentResult? <CustomizeFeatures content={features2ContentResult} /> : <Features pageName={pageName} />}
                <FAQs locale={locale} pageName={pageName} />
                <RelatedVideo pageName={pageName} siteConfig={siteConfig2} />
                <Comments pageName={pageName} siteConfig={siteConfig2} />
              </SectionWrapper>
            </div>
            <Recommendation locale={locale} />
            <DownloadGame pageName={pageName} siteConfig={siteConfig2} />
          </div>
          
          {/* 右侧推荐卡片 - 移动端隐藏 */}
          <GameRecommendationCard locale={locale} />
        </div>
      </div>
    </div>
  );

  if (mainConfig.templateType === 'game-box') {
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
