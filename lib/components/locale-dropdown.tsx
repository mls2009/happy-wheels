'use client';

import { getCurrentLocaleName, localeNames } from '@/lib/i18n/locales';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/lib/ui/components/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/lib/ui/components/dropdown-menu';
import { cn } from '@/lib/utils/commons';
import { ChevronDown, ChevronRight, Languages } from 'lucide-react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import gameMessages from '@/lib/config/game-page-messages.json';
import { getGameSupportedLocales } from '@/lib/utils/content-completeness';

interface LocaleDropdownProps {
  type?: 'link' | 'button';
}

export function LocaleDropdown({ type = 'button' }: LocaleDropdownProps) {
  const pathname = usePathname();
  const locale = useLocale();
  // 从pathname中移除当前locale前缀,并处理特殊情况
  const cleanPathname = pathname === `/${locale}` ? '/' : pathname.replace(new RegExp(`^/${locale}`), '');
  const currentLocaleName = getCurrentLocaleName(locale);

  // 检测是否为游戏页面并提取游戏名称
  const gamePathMatch = cleanPathname.match(/^\/games\/([^\/]+)$/);
  const isGamePage = !!gamePathMatch;
  const gameName = gamePathMatch ? gamePathMatch[1] : null;

  // 根据页面类型获取可用语言列表
  let availableLocales: string[];
  if (isGamePage && gameName) {
    // 游戏页面：使用该游戏支持的语言
    availableLocales = getGameSupportedLocales(gameName);
    // 添加调试信息
    console.log('🔍 LocaleDropdown Debug:', {
      pathname,
      cleanPathname,
      isGamePage,
      gameName,
      availableLocales,
      allGameMessages: Object.keys(gameMessages),
      localeNamesKeys: Object.keys(localeNames)
    });
  } else {
    // 非游戏页面：使用全局游戏消息配置中的语言
    availableLocales = Object.keys(gameMessages);
    console.log('🔍 Non-game page availableLocales:', availableLocales);
  }
  
  // 只显示支持的语言，并按字母顺序排序
  const sortedLocales = Object.entries(localeNames)
    .filter(([key]) => {
      const isIncluded = availableLocales.includes(key);
      console.log(`🔍 Language filter: ${key} -> ${isIncluded ? '✅ INCLUDED' : '❌ EXCLUDED'}`);
      return isIncluded;
    })
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB));
  
  console.log('🎯 Final sortedLocales:', sortedLocales.map(([key, name]) => `${key}: ${name}`));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {type === 'button' ? (
          <Button 
            variant="ghost" 
            className="text-navbar-foreground/80 hover:bg-navbar-foreground/10 hover:text-navbar-foreground transition-colors" 
            size="sm"
          >
            <Languages className="mr-2 h-4 w-4" />
            {currentLocaleName}
          </Button>
        ) : (
          <Button 
            variant="ghost" 
            className="w-full justify-start text-navbar-foreground/80 hover:bg-navbar-foreground/10 hover:text-navbar-foreground transition-colors"
          >
            <Languages className="mr-2 h-4 w-4" />
            {currentLocaleName}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="start" 
        className="w-[400px] bg-background/95 backdrop-blur-sm p-4 border-border"
      >
        <div className="grid grid-cols-2 gap-2">
          {sortedLocales.map(([key, name]) => {
            console.log(`🗣️ Displaying language ${key} (${name})`);
            return (
              <DropdownMenuItem key={key} asChild>
                <Link
                  className={cn(
                    'flex items-center gap-2 w-full rounded-md px-2 py-2 hover:bg-navbar-foreground/10 cursor-pointer',
                    locale === key ? 'text-navbar-foreground bg-navbar-foreground/10' : 'text-navbar-foreground/80 hover:text-navbar-foreground'
                  )}
                  href={cleanPathname}
                  locale={key==="en"?".":key}
                >
                  <ChevronRight className="h-4 w-4" />
                  {name}
                  <span className="ml-auto text-xs text-green-500">✓</span>
                </Link>
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}