// 游戏页面模板
// 使用方法：
// 1. 复制这个文件到新游戏目录
// 2. 修改游戏名称和配置
// 3. 所有语言逻辑自动处理

import { alternatesLanguage, defaultLocale, locales } from '@/lib/i18n/locales';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generateGameMetadata } from '@/lib/utils/game-metadata';
import dynamic from 'next/dynamic';
import { generateAutoGameStaticParams } from '@/lib/utils/game-page-generator';
import { getGameSupportedLocales } from '@/lib/utils/content-completeness';
import { siteConfig as mainConfig } from '@/lib/config/site';

// 游戏配置 - 修改这里
const GAME_NAME = 'your-game-name'; // 替换为实际游戏名称

// 自动生成静态参数 - 无需修改
export async function generateStaticParams() {
  return generateAutoGameStaticParams();
}

// 自动生成元数据 - 无需修改
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  
  // 使用主配置作为基础，只覆盖必要的字段
  const gameSiteConfig = {
    ...mainConfig,
    name: GAME_NAME,
    pageName: GAME_NAME,
    pagePath: `/games/${GAME_NAME}`,
  };
  
  return generateGameMetadata({
    locale,
    siteConfig: gameSiteConfig,
    gameConfig: {
      name: GAME_NAME,
      categories: ['Featured Games'],
      createdTime: '2024-01-01',
      updatedTime: '2024-01-01',
    },
  });
}

// 页面组件 - 根据需要修改内容
export default async function GamePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale = defaultLocale } = await params;
  
  // 自动检测游戏名称
  const stack = new Error().stack || '';
  const gameLine = stack.split('\n').find(line => line.includes('games/') && line.includes('page.tsx'));
  const gameNameMatch = gameLine?.match(/games\/([^\/]+)\/page\.tsx/);
  const gameName = gameNameMatch ? gameNameMatch[1] : GAME_NAME;
  
  // 检查当前语言是否支持该游戏
  const supportedLocales = getGameSupportedLocales(gameName);
  if (!supportedLocales.includes(locale)) {
    // 重定向到英语版本
    console.log(`⚠️ 语言 ${locale} 不支持游戏 ${gameName}，重定向到英语版本`);
    redirect(`/en/games/${gameName}`);
  }
  
  setRequestLocale(locale);
  
  // 这里返回你的游戏页面内容
  return (
    <div className="bg-background pt-5 pb-5">
      <div className="container mx-auto">
        <h1>游戏: {gameName}</h1>
        <p>语言: {locale}</p>
        <p>支持的语言: {supportedLocales.join(', ')}</p>
        
        {/* 在这里添加你的游戏页面内容 */}
        <div className="mt-8">
          <h2>游戏内容</h2>
          <p>这是游戏页面的主要内容区域</p>
        </div>
      </div>
    </div>
  );
} 
