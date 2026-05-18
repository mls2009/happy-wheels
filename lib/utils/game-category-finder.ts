import { GameCategory } from '@/lib/types';

/**
 * 查找游戏所属的分类
 * @param gameUrl 游戏URL
 * @param categories 所有游戏分类
 * @returns 游戏所属的分类，优先返回非Featured Games的分类，如果只有Featured Games则返回null
 */
export function findGameCategory(gameUrl: string, categories: GameCategory[]): GameCategory | null {
  // 首先尝试在非Featured Games分类中查找
  for (const category of categories) {
    if (category.name !== 'Featured Games' && category.games?.some(game => game.url === gameUrl)) {
      return category;
    }
  }

  // 如果没找到非Featured Games的分类，返回null
  // 因为Featured Games不参与面包屑导航
  return null;
} 