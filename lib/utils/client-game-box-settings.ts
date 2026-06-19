import type { GameCategory } from '@/lib/types';
import enGameBox from '@/resources/game-box/en.json';

type GameBoxData = {
  categories?: GameCategory[];
};

const gameBoxByLocale: Record<string, GameBoxData> = {
  'en': enGameBox as GameBoxData,
};

export function getClientCategories(locale?: string): GameCategory[] {
  return (gameBoxByLocale[locale || 'en'] || gameBoxByLocale.en)?.categories || [];
}
