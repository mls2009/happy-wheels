import { getTranslations } from 'next-intl/server';
import { loadSiteConfig } from '@/lib/utils/resource';
import SmartContent from '@/lib/components/SmartContent';

export default async function Features({pageName}:{pageName:string|null|undefined}) {
  const prefix = pageName ? pageName + '.' : '';
  const t = await getTranslations(`${prefix}HomeFeatures`);
  const siteConfig = await loadSiteConfig(pageName);
  
  // 区分首页和游戏详情页：
  // - 首页（没有 pageName）：使用 /game_screenshot.webp
  // - 游戏详情页（有 pageName）：优先使用配置的 screenshotUrl，回退到默认命名
  let game_screenshot_path;
  if (!pageName) {
    // 首页：使用固定的默认截图
    game_screenshot_path = '/game_screenshot.webp';
  } else {
    // 游戏详情页：使用配置的 screenshotUrl 或默认路径
    game_screenshot_path = siteConfig.screenshotUrl || `/games/${pageName}/game_screenshot.webp`;
  }
  return (
    <>
      <h1 className="text-xl md:text-5xl font-bold text-left mb-4 md:mb-8 text-feature-title font-leckerli">{t('gameTitle')}</h1>

      <div className="flex flex-row mb-4 md:mb-8 items-center">
        <section className="flex-1 pr-4 md:pr-8">
          <h2 className="text-lg md:text-3xl font-semibold mb-2 md:mb-4 text-feature-title font-leckerli">{t('whatIsTitle')}</h2>
          <SmartContent 
            content={t('whatIsDescription')} 
            className="text-sm md:text-base text-feature-description"
          />
        </section>
        <div className="flex-shrink-0 w-1/3">
          <div className="bg-feature-card rounded-2xl p-1">
            <div className="h-[150px] md:h-[250px] overflow-hidden rounded-xl">
              <img
                src={game_screenshot_path}
                alt="Game screenshot"
                className="w-full h-full object-cover object-top rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>

      <section className="mb-4 md:mb-8">
        <h2 className="text-lg md:text-3xl font-semibold mb-2 md:mb-4 text-feature-title font-leckerli">{t('howToPlayTitle')}</h2>
        <ul className="list-disc pl-4 md:pl-6 space-y-1 md:space-y-2 text-sm md:text-base text-feature-description">
          <li><SmartContent content={t('howToPlayStep1')} /></li>
          <li><SmartContent content={t('howToPlayStep2')} /></li>
          <li><SmartContent content={t('howToPlayStep3')} /></li>
        </ul>
      </section>
      <section className="mb-4 md:mb-8">
        <h2 className="text-lg md:text-3xl font-semibold mb-2 md:mb-4 text-feature-title font-leckerli">
          {t('keyFeaturesTitle')}
        </h2>
        <ul className="grid grid-cols-2 gap-2 md:gap-4">
          {['feature1', 'feature2', 'feature3', 'feature4'].map((feature, index) => (
            <li key={index} className="bg-feature-card hover:bg-feature-card-hover transition-colors p-2 md:p-4 rounded-lg">
              <h3 className="text-base md:text-xl font-semibold mb-1 md:mb-2 text-feature-title">{t(`${feature}Title`)}</h3>
              <SmartContent 
                content={t(`${feature}Description`)} 
                className="text-xs md:text-base text-feature-description"
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
