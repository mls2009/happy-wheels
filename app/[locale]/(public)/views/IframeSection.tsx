import { getLocale, getTranslations } from 'next-intl/server';
import { loadSiteConfig } from '@/lib/utils/resource';
import PopupWindows from './PopupWindows';
import Ad from './Ad';
import LazyIframe from './LazyIframe';

function getYoutubeVideoId(url: string): string {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
}

export default async function IframeSection({pageName}:{pageName:string|null|undefined}) {
  const prefix = pageName ? pageName + '.' : '';
  const t = await getTranslations(`${prefix}HomeIframe`);
  const t2 = await getTranslations(`${prefix}Loading`);
  const gameT = await getTranslations(prefix ? prefix.slice(0, -1) : ''); // 获取游戏标题翻译
  const siteConfig = await loadSiteConfig(pageName);
  const isIframe = siteConfig.gameType === 'iframe';
  const isPopup = siteConfig.gameType === 'popup';
  // 区分首页和游戏详情页的截图路径：
  // - 首页（没有 pageName）：使用 /game_screenshot.webp
  // - 游戏详情页（有 pageName）：使用配置的 screenshotUrl
  const game_screenshot_path = !pageName ? '/game_screenshot.webp' : siteConfig.screenshotUrl;
  
  // 获取正确的游戏标题
  const gameTitle = pageName ? (gameT('title') || siteConfig.name || pageName) : t('title');

  return (
    <section className="text-iframe-foreground flex flex-col items-center justify-center  px-2 mb-4 relative h-[300px] md:h-[650px] ">
      {/* 背景容器 - 添加圆角 */}
      <div className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden">
        {/* 背景图片处理 */}
        {siteConfig.bgType === 'image' && siteConfig.bgImage && (
          <div 
            className="absolute inset-0 w-full h-full"
            style={{
              backgroundImage: `url(${siteConfig.bgImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          >
            <div className="absolute inset-0 bg-iframe-overlay backdrop-blur-sm" />
          </div>
        )}
        
        {/* 视频背景处理 */}
        {siteConfig.bgType === 'video' && siteConfig.bgVideo && (
          <div className="absolute inset-0 w-full h-full">
            {siteConfig.bgVideo.includes('youtube.com') || siteConfig.bgVideo.includes('youtu.be') ? (
              <>
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${getYoutubeVideoId(siteConfig.bgVideo)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${getYoutubeVideoId(siteConfig.bgVideo)}&playsinline=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <div className="absolute inset-0 bg-iframe-overlay backdrop-blur-sm pointer-events-none" />
              </>
            ) : (
              <>
                <video
                  className="absolute inset-0 w-full h-full object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                >
                  <source src={siteConfig.bgVideo} type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-iframe-overlay backdrop-blur-sm pointer-events-none" />
              </>
            )}
          </div>
        )}
      </div>

      {/* iframe 容器 - 使用绝对定位完全覆盖背景 */}
      <div className="absolute inset-0 z-10 w-full h-full rounded-2xl">
        {isIframe && (
          <div className="w-full h-full">
            <LazyIframe 
              gameIframeUrl={siteConfig.gameIframeUrl} 
              title={gameTitle}  
              gameImage={game_screenshot_path}
              description={t('description')} 
              playGameButtonText={t('playGame')} 
              loadingTitle={t2('title')}
              pageName={pageName}
            />
          </div>
        )}
        
        {siteConfig.gameType === 'download' && siteConfig.gameDownload?.showDownloadButton && (
          <div className="w-full h-full">
            <LazyIframe 
              gameIframeUrl="#" 
              title={gameTitle}
              gameImage={game_screenshot_path}
              description={t('description')}
              playGameButtonText={t('downloadGame')}
              type="download"
              pageName={pageName}
              loadingTitle={t2('title')}
            />
          </div>
        )}
        
        {isPopup && (
          <div className="flex justify-center items-center py-8 w-full h-full">
            <PopupWindows pageName={pageName} siteConfig={{...siteConfig}} />
          </div>
        )}
      </div>
      
      <Ad/>
    </section>
  );
}
