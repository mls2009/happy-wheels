'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/lib/ui/components/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/lib/ui/components/sheet';
import { Menu, Globe, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { localeNames, locales } from '@/lib/i18n/locales';
import { getCompleteLocales, getGameSupportedLocales } from '@/lib/utils/content-completeness';
import { useRouter, usePathname } from '@/lib/i18n/navigation';
import { useSidebar } from '@/lib/context/SidebarContext';
import GameSearch from '@/lib/components/search/GameSearch';
import { CategoryNavigation } from '@/lib/components/navigation/CategoryNavigation';
import { Link } from '@/lib/i18n/navigation';
import { siteConfig } from '@/lib/config/site';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [availableLocales, setAvailableLocales] = useState<string[]>([]);
  const locale = useLocale();
  const nt = useTranslations('Navbar');
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const { isExpanded, setIsExpanded, isMobileExpanded, setIsMobileExpanded } = useSidebar();

  useEffect(() => {
    const updateAvailableLocales = async () => {
      try {
        // 检测是否为游戏页面并提取游戏名称
        const gamePathMatch = pathname.match(/^\/games\/([^\/]+)$/);
        const isGamePage = !!gamePathMatch;
        const gameName = gamePathMatch ? gamePathMatch[1] : null;

        console.log('🔍 Navbar - Updating available locales:', {
          pathname,
          isGamePage,
          gameName
        });

        let locales: string[];
        if (isGamePage && gameName) {
          // 游戏页面：使用该游戏支持的语言
          locales = getGameSupportedLocales(gameName);
          console.log('🎯 Game page - using game-specific locales:', locales);
        } else {
          // 非游戏页面：使用全局完整语言
          locales = await getCompleteLocales();
          console.log('🌐 Non-game page - using complete locales:', locales);
        }
        
        setAvailableLocales(locales);
      } catch (error) {
        console.error('Failed to update available locales:', error);
        setAvailableLocales([...locales]);
      }
    };
    
    updateAvailableLocales();
  }, [pathname]);

  const handleLanguageChange = (targetLocale: string) => {
    if (!availableLocales.includes(targetLocale)) {
      // 如果目标语言不可用，重定向到英语页面
      console.log(`⚠️ 目标语言 ${targetLocale} 不可用，重定向到英语页面`);
      const englishPath = pathname.replace(`/${locale}`, '/en').replace(/^\/en/, '');
      router.push(englishPath, { locale: 'en' });
      setIsOpen(false);
      return;
    }
    // 保留当前路径，切换语言
    router.push(pathname, { locale: targetLocale });
    setIsOpen(false);
  };

  const toggleSidebar = () => {
    // 检查是否为移动端
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      // 移动端：切换移动端侧边栏状态
      setIsMobileExpanded(!isMobileExpanded);
    } else {
      // 桌面端：切换桌面端侧边栏状态
      setIsExpanded(!isExpanded);
    }
  };

  // 统一的条目样式（桌面与移动端共用）
  const itemClass = (lang: string) => `w-full text-left px-3 py-2 text-sm rounded-md transition-colors ` +
    `${availableLocales.includes(lang) ? 'hover:bg-hover focus:bg-hover' : 'opacity-40 cursor-not-allowed'} ` +
    `${lang === locale ? 'text-primary font-medium bg-primary/10' : ''}`;

  // 只显示可用的语言
  const displayLocales = locales.filter(loc => availableLocales.includes(loc));

  return (
    <nav className="bg-navbar text-navbar-foreground">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* 左侧：移动端汉堡 + Logo */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="md:hidden"
              aria-label="Open Sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center">
              <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
                <img
                  src="/logo.svg"
                  alt={`${t('title')} logo`}
                  className="h-14 w-auto mr-2"
                />
                {siteConfig.isShowNavbarTitle && (
                  <span className="text-xl font-bold">{t('title')}</span>
                )}
              </Link>
            </div>
          </div>

          {/* 右侧：游戏分类 + 搜索框 + 语言切换 */}
          <div className="hidden md:flex items-center space-x-4">
            {/* 游戏分类 */}
            <CategoryNavigation />
            
            {/* 搜索框 */}
            <GameSearch placeholder={t('Common.search') as any || 'Search games...'} />
            
            {/* 语言切换 */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2"
              >
                <Globe className="h-4 w-4" />
                <span>{localeNames[locale] || locale}</span>
              </Button>
              {isOpen && (
                <div className="absolute right-0 mt-2 w-56 max-h-[70vh] overflow-auto bg-navbar/95 text-navbar-foreground backdrop-blur supports-[backdrop-filter]:bg-navbar/80 border border-border rounded-xl shadow-xl py-1 z-50">
                  {displayLocales.map((loc) => (
                    <button
                      key={loc}
                      onClick={() => handleLanguageChange(loc)}
                      className={itemClass(loc)}
                    >
                      {localeNames[loc] || loc}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 移动端语言切换抽屉 */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" aria-label="Open Language">
                  <Globe className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="bg-navbar text-navbar-foreground border-l border-border">
                <SheetHeader>
                  <SheetTitle className="text-navbar-foreground">{t('Common.languageSelection')}</SheetTitle>
                </SheetHeader>
                <div className="mt-4">
                  <div className="space-y-2">
                    {displayLocales.map((loc) => (
                      <button
                        key={loc}
                        onClick={() => handleLanguageChange(loc)}
                        className={itemClass(loc)}
                      >
                        {localeNames[loc] || loc}
                      </button>
                    ))}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
