'use client';

import { Button } from '@nextui-org/button';
import { useTranslations } from 'next-intl';
import { useEffect, useState, useRef, useCallback } from 'react';
import ShareModal from './ShareModal';

export default function IframeButton({
  pageName
}: {
  pageName: string | null | undefined;
}) {
  // 修复翻译键问题：确保pageName存在时才添加前缀
  const prefix = pageName && pageName !== '' ? `${pageName}.` : '';
  const t = useTranslations(`${prefix}HomeIframe`);
  
  // 缓存元素引用
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isFullscreenLoading, setIsFullscreenLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [currentUrl, setCurrentUrl] = useState('');

  // 获取当前URL
  useEffect(() => {
    setCurrentUrl(window.location.href);
  }, []);

  // 在组件挂载时缓存iframe元素引用，并监听iframe状态
  useEffect(() => {
    const checkIframe = () => {
      const iframe = document.querySelector('#iframe-container') as HTMLIFrameElement;
      if (iframe && iframe.src && iframe.src !== 'about:blank') {
        iframeRef.current = iframe;
        setIframeReady(true);
        return true;
      }
      return false;
    };

    // 立即检查一次
    if (!checkIframe()) {
      // 如果iframe还没准备好，设置轮询检查
      const interval = setInterval(() => {
        if (checkIframe()) {
          clearInterval(interval);
        }
      }, 500);

      // 最多等待10秒
      setTimeout(() => {
        clearInterval(interval);
      }, 10000);

      return () => clearInterval(interval);
    }
  }, []);

  // 监听全屏状态变化
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFullscreenNow = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      
      setIsFullscreen(isFullscreenNow);
      
      if (isFullscreenNow && iframeRef.current) {
        // 全屏成功后，延迟处理iframe的焦点和渲染
        setTimeout(() => {
          if (iframeRef.current) {
            try {
              // 确保iframe可见
              iframeRef.current.style.visibility = 'visible';
              iframeRef.current.style.opacity = '1';
              
              // 尝试设置焦点
              iframeRef.current.focus();
              
              // 触发重新渲染 - 使用更温和的方式
              const currentSrc = iframeRef.current.src;
              if (currentSrc && currentSrc !== 'about:blank') {
                // 重新加载iframe内容
                iframeRef.current.src = currentSrc;
              }
            } catch (error) {
              console.error('全屏后处理iframe失败:', error);
            }
          }
        }, 200); // 增加延迟时间
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  // 优化的全屏请求函数
  const requestFullscreen = useCallback(async (element: Element): Promise<boolean> => {
    try {
      if (element.requestFullscreen) {
        await element.requestFullscreen();
        return true;
      } else if ('mozRequestFullScreen' in element) {
        await (element as any).mozRequestFullScreen();
        return true;
      } else if ('webkitRequestFullscreen' in element) {
        await (element as any).webkitRequestFullscreen();
        return true;
      } else if ('msRequestFullscreen' in element) {
        await (element as any).msRequestFullscreen();
        return true;
      }
      return false;
    } catch (error) {
      console.error(`全屏请求错误: ${error}`);
      return false;
    }
  }, []);

  // 简化的全屏处理逻辑
  const handleFullscreen = useCallback(async () => {
    if (isFullscreenLoading || !iframeReady) return; // 防止重复点击或iframe未准备好
    
    setIsFullscreenLoading(true);
    
    try {
      // 确保iframe引用有效
      if (iframeRef.current && iframeRef.current.src) {
        // 确保iframe在请求全屏前是可见的
        iframeRef.current.style.visibility = 'visible';
        iframeRef.current.style.opacity = '1';
        
        const success = await requestFullscreen(iframeRef.current);
        if (!success) {
          console.error('全屏请求失败');
        }
      } else {
        // 如果缓存引用失效，重新查找一次
        const iframeElement = document.querySelector('#iframe-container') as HTMLIFrameElement;
        if (iframeElement && iframeElement.src && iframeElement.src !== 'about:blank') {
          await requestFullscreen(iframeElement);
        } else {
          console.error('找不到有效的iframe元素或iframe未加载完成');
          alert('游戏还未加载完成，请稍后再试');
        }
      }
    } catch (error) {
      console.error('全屏操作失败:', error);
      alert('全屏操作失败，请重试');
    } finally {
      // 延迟重置状态，给用户足够时间看到反馈
      setTimeout(() => {
        setIsFullscreenLoading(false);
      }, 1000);
    }
  }, [isFullscreenLoading, iframeReady, requestFullscreen]);

  // 退出全屏
  const handleExitFullscreen = useCallback(async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      } else if ((document as any).mozCancelFullScreen) {
        await (document as any).mozCancelFullScreen();
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen();
      }
    } catch (error) {
      console.error('退出全屏失败:', error);
    }
  }, []);

  return (
    <div className="flex justify-center space-x-4">
      <Button
        onClick={isFullscreen ? handleExitFullscreen : handleFullscreen}
        disabled={isFullscreenLoading || !iframeReady}
        className={`font-bold py-2 px-6 rounded-full shadow-md transition duration-300 ease-in-out hover:shadow-lg ${
          isFullscreenLoading 
            ? 'bg-gray-400 cursor-not-allowed' 
            : !iframeReady
            ? 'bg-gray-400 cursor-not-allowed'
            : isFullscreen
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-secondary hover:bg-feature-card-hover text-secondary-foreground'
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          {isFullscreen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
          )}
        </svg>
        {isFullscreenLoading 
          ? 'Entering Fullscreen...' 
          : !iframeReady
          ? 'Waiting for Game...'
          : isFullscreen 
          ? 'Exit Fullscreen' 
          : t('fullscreenButton')
        }
      </Button>
      <Button
        onClick={() => setShowShareModal(true)}
        className="bg-download-button hover:bg-download-button-hover text-download-button-foreground font-bold py-2 px-6 rounded-full shadow-md transition duration-300 ease-in-out hover:shadow-lg"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
        {t('shareButton')}
      </Button>
      
      {/* 分享弹框 */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        url={currentUrl}
      />
    </div>
  );
}
