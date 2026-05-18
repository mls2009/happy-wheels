import { locales } from '@/lib/i18n/locales';
import { getGameSupportedLocales } from '@/lib/utils/content-completeness';

/**
 * 为指定游戏生成静态参数
 * @param gameName 游戏名称（如 'golf-hit', 'dude-theft-auto'）
 * @returns 静态参数数组
 */
export function generateGameStaticParams(gameName: string) {
  const supportedLocales = getGameSupportedLocales(gameName);
  
  console.log(`🎮 生成游戏页面 ${gameName}: ${supportedLocales.join(', ')}`);
  console.log(`❌ 跳过不支持语言: ${locales.filter(l => !supportedLocales.includes(l)).join(', ')}`);
  
  return supportedLocales.map((locale) => ({ locale }));
}

/**
 * 通用游戏页面静态参数生成器
 * 这个函数可以在任何游戏页面中使用，无需手动指定游戏名称
 * @returns 静态参数数组
 */
export function generateAutoGameStaticParams() {
  // 使用 Error.stack 来获取调用栈，从而检测游戏名称
  const stack = new Error().stack || '';
  const lines = stack.split('\n');
  
  // 查找包含 games/ 和 page.tsx 的行
  const gameLine = lines.find(line => line.includes('games/') && line.includes('page.tsx'));
  if (!gameLine) {
    console.error('❌ 无法从调用栈检测游戏名称');
    return [];
  }
  
  // 提取游戏名称
  const gameNameMatch = gameLine.match(/games\/([^\/]+)\/page\.tsx/);
  if (!gameNameMatch) {
    console.error('❌ 无法从调用栈提取游戏名称:', gameLine);
    return [];
  }
  
  const gameName = gameNameMatch[1];
  console.log(`🔍 自动检测到游戏名称: ${gameName}`);
  return generateGameStaticParams(gameName);
}

/**
 * 检查指定游戏是否支持指定语言
 * @param gameName 游戏名称
 * @param locale 语言代码
 * @returns 是否支持
 */
export function isGameLocaleSupported(gameName: string, locale: string): boolean {
  const supportedLocales = getGameSupportedLocales(gameName);
  return supportedLocales.includes(locale);
}

/**
 * 获取游戏页面的重定向URL（当语言不支持时）
 * @param gameName 游戏名称
 * @param currentLocale 当前语言
 * @param targetLocale 目标语言
 * @returns 重定向URL
 */
export function getGameRedirectUrl(gameName: string, currentLocale: string, targetLocale: string): string | null {
  if (isGameLocaleSupported(gameName, targetLocale)) {
    return null; // 不需要重定向
  }
  
  // 重定向到英语页面
  return `/en/games/${gameName}`;
}

/**
 * 通用游戏页面语言检测和重定向逻辑
 * 这个函数可以在任何游戏页面组件中使用
 * @param locale 当前语言
 * @param gameName 游戏名称（可选，如果不提供则自动检测）
 * @returns 重定向对象或null
 */
export function checkGameLanguageSupport(locale: string, gameName?: string): string | null {
  // 如果没有提供游戏名称，自动检测
  if (!gameName) {
    const stack = new Error().stack || '';
    const lines = stack.split('\n');
    const gameLine = lines.find(line => line.includes('games/') && line.includes('page.tsx'));
    if (gameLine) {
      const gameNameMatch = gameLine.match(/games\/([^\/]+)\/page\.tsx/);
      gameName = gameNameMatch ? gameNameMatch[1] : undefined;
    }
  }
  
  if (!gameName) {
    console.error('❌ 无法检测游戏名称');
    return null;
  }
  
  // 检查当前语言是否支持该游戏
  const supportedLocales = getGameSupportedLocales(gameName);
  if (!supportedLocales.includes(locale)) {
    // 重定向到英语版本
    console.log(`⚠️ 语言 ${locale} 不支持游戏 ${gameName}，重定向到英语版本`);
    return `/en/games/${gameName}`;
  }
  
  return null; // 不需要重定向
} 
