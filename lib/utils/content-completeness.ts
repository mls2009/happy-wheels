import { locales } from '@/lib/i18n/locales';
import gameMessages from '@/lib/config/game-page-messages.json';

/**
 * 检查指定语言是否有完整的游戏内容
 * 只需要检查基础消息和游戏消息配置
 */
export async function hasCompleteGameContent(locale: string): Promise<boolean> {
  try {
    // 1. 检查基础消息文件
    if (!locale) {
      console.log('❌ locale is undefined');
      return false;
    }
    const baseMessages = await import(`../../messages/${locale}.json`);
    if (!baseMessages || !baseMessages.default?.title || !baseMessages.default?.description || !baseMessages.default?.slogan) {
      console.log(`❌ ${locale}: 基础消息不完整或无法加载`);
      return false;
    }
    
    // 2. 检查游戏消息配置 - 这是关键！
    const localeGameMessages = gameMessages[locale as keyof typeof gameMessages] || [];
    if (localeGameMessages.length === 0) {
      console.log(`❌ ${locale}: 无游戏消息配置`);
      return false;
    }
    
    console.log(`✅ ${locale}: 内容完整 (${localeGameMessages.length} 个游戏)`);
    return true;
  } catch (error) {
    console.log(`❌ ${locale}: 检查失败:`, error);
    return false;
  }
}

/**
 * 获取所有有完整内容的语言
 */
export async function getCompleteLocales(): Promise<string[]> {
  const results = await Promise.all(
    locales.map(async (locale) => ({
      locale,
      isComplete: await hasCompleteGameContent(locale)
    }))
  );
  return results.filter(result => result.isComplete).map(result => result.locale);
}

/**
 * 获取所有内容不完整的语言
 */
export async function getIncompleteLocales(): Promise<string[]> {
  const results = await Promise.all(
    locales.map(async (locale) => ({
      locale,
      isComplete: await hasCompleteGameContent(locale)
    }))
  );
  return results.filter(result => !result.isComplete).map(result => result.locale);
}

/**
 * 检查指定语言是否支持指定游戏
 */
export function hasGameSupport(locale: string, gameName: string): boolean {
  try {
    const localeGameMessages = gameMessages[locale as keyof typeof gameMessages] || [];
    return localeGameMessages.includes(`/games/${gameName}.json`);
  } catch {
    return false;
  }
}

/**
 * 获取指定游戏支持的所有语言
 */
export function getGameSupportedLocales(gameName: string): string[] {
  console.log(`🔍 getGameSupportedLocales called for: ${gameName}`);
  console.log('📋 gameMessages:', gameMessages);
  
  const supportedLocales = Object.keys(gameMessages).filter(locale => {
    const isSupported = hasGameSupport(locale, gameName);
    console.log(`${isSupported ? '✅' : '❌'} ${locale}: ${isSupported}`);
    return isSupported;
  });
  
  console.log(`🎯 Final supported locales for ${gameName}:`, supportedLocales);
  return supportedLocales;
} 