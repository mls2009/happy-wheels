import path from "path";
import fs from "fs";
import { GameBoxSettings, RecommendationItem } from "../types";

/**
 * 处理游戏标题，如果包含 | 则只取前面部分作为卡片名称
 */
function processGameTitle(title: string | undefined): string | undefined {
  if (!title) return title;
  // 如果标题包含 |，只取前面的部分作为卡片名称
  if (title.includes('|')) {
    return title.split('|')[0].trim();
  }
  return title;
}

// 尝试导入预生成的游戏数据
let preGeneratedGamesData: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  preGeneratedGamesData = require('../config/generated-games-data.json');
} catch {
  console.warn('预生成的游戏数据不存在，将尝试运行时读取');
}
/**
 * 获取首页设置
 * @param locale 语言
 */
export const getHomeSettings = async (locale: string) => {
  let settings: GameBoxSettings = {
    recommended: [],
    categories: [],
    allGames: []
  };
  const defaultLoclae = 'en';
  const enSettings = (await import(`@/resources/game-box/${defaultLoclae}.json`)).default as unknown as GameBoxSettings;
  try {
    // 1. 加载基础配置
    try {
      settings = (await import(`@/resources/game-box/${locale}.json`)).default  as unknown as GameBoxSettings;
      // 使用默认语言的推荐游戏
      settings.recommended = enSettings.recommended;
    } catch {
      try{
        // 不可直接写死en,避免编译时，因为文件不存在导致报错。而是采用动态拼接参数
        settings = (await import(`@/resources/game-box/${defaultLoclae}.json`)).default as unknown as GameBoxSettings;
        settings.recommended = enSettings.recommended;
      }catch{
        // 非盒子游戏模板，有可能不存在这个en.json文件，避免报错
        return settings;
      }
    }

    // 2. 加载游戏数据（优先使用预生成数据，作为备选才使用运行时读取）
    const allGames: Array<{
      config: any,
      item: RecommendationItem
    }> = [];
    
    if (preGeneratedGamesData && preGeneratedGamesData.games) {
      console.log('DEBUG: 使用预生成的游戏数据');
      console.log('DEBUG: 预生成数据包含游戏数:', preGeneratedGamesData.totalGames);
      
      // 使用预生成的游戏数据
      for (const gameData of preGeneratedGamesData.games) {
        const siteConfig = gameData.config;
        
        // 确保 siteConfig 存在且有 pageName
        if (!siteConfig || !siteConfig.pageName) {
          console.warn('DEBUG: 跳过无效的游戏数据:', gameData);
          continue;
        }
        
        // 读取游戏多语言配置
        const messagesPath = path.join(process.cwd(), 'messages', locale, 'games', `${siteConfig.pageName}.json`);
        let gameTitle;
        try {
          const messages = JSON.parse(fs.readFileSync(messagesPath, 'utf-8'));
          gameTitle = processGameTitle(messages[siteConfig.pageName]?.title);
        } catch {
          // 如果找不到对应语言的配置，使用pageName作为标题
          gameTitle = siteConfig.pageName;
        }
        
        // 创建游戏项
        const gameItem: RecommendationItem = {
          title: gameTitle,
          url: siteConfig.pagePath,
          cover: siteConfig.screenshotUrl,
          visible: true
        };
        
        allGames.push({
          config: siteConfig,
          item: gameItem
        });
      }
    } else {
      console.log('DEBUG: 预生成数据不可用，尝试运行时读取');
      
      // 备选方案：运行时读取games目录（可能在生产环境失败）
      const gamesDir = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games');
      
      try {
        const allGameDirs = fs
          .readdirSync(gamesDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
          .filter((name) => name !== '[game]' && !name.startsWith('.'));
        
        console.log('DEBUG: 运行时发现游戏目录:', allGameDirs);
        
        for (const gameSlug of allGameDirs) {
          const gamePath = path.join(gamesDir, gameSlug);
          const siteConfigPath = path.join(gamePath, 'config', 'config.json');

          // 如果 config.json 不存在则跳过，避免 ENOENT
          if (!fs.existsSync(siteConfigPath)) {
            continue;
          }

          try {
            const siteConfig = JSON.parse(fs.readFileSync(siteConfigPath, 'utf-8'));
            
            // 读取游戏多语言配置
            const messagesPath = path.join(process.cwd(), 'messages', locale, 'games', `${siteConfig.pageName}.json`);
            let gameTitle;
            try {
              const messages = JSON.parse(fs.readFileSync(messagesPath, 'utf-8'));
              gameTitle = processGameTitle(messages[siteConfig.pageName]?.title);
            } catch {
              // 如果找不到对应语言的配置，使用pageName作为标题
              gameTitle = siteConfig.pageName;
            }
            
            // 创建游戏项
            const gameItem: RecommendationItem = {
              title: gameTitle,
              url: siteConfig.pagePath,
              cover: siteConfig.screenshotUrl,
              visible: true
            };
            
            allGames.push({
              config: siteConfig,
              item: gameItem
            });
            
          } catch (err) {
            // 解析失败时跳过该游戏，防止构建中断
            console.warn(`[game-box] skip ${gameSlug}: ${String(err)}`);
            continue;
          }
        }
        
        // 根据更新时间排序
        allGames.sort((a, b) => {
          const aTime = a.config.updatedTime || a.config.createdTime || '0';
          const bTime = b.config.updatedTime || b.config.createdTime || '0';
          return bTime.localeCompare(aTime); // 倒序排列
        });
      } catch (error) {
        console.warn('DEBUG: 运行时读取游戏目录失败，无游戏数据可用:', error);
        // 不使用兜底方案，直接返回空的游戏列表
        return settings;
      }
    }
    
    // 根据更新时间排序（如果使用预生成数据，数据已经排序过了）
    if (!preGeneratedGamesData || !preGeneratedGamesData.games) {
      allGames.sort((a, b) => {
        const aTime = a.config.updatedTime || a.config.createdTime || '0';
        const bTime = b.config.updatedTime || b.config.createdTime || '0';
        return bTime.localeCompare(aTime); // 倒序排列
      });
    }
    
    // 设置position并添加到对应分类
    allGames.forEach((game, index) => {
      game.item.position = allGames.length - index; // 位置值越大越靠前
      
      // 将游戏添加到对应的分类中
      if (Array.isArray(game.config.categories)) {
        console.log(`DEBUG: Processing game ${game.config.pageName} with categories:`, game.config.categories);
        for (const tag of game.config.categories) {
          // 根据名字从英文设置当中找到对应的分类，获得分类的path与当前多语言分类的path比较
          const enCategory = enSettings.categories.find(c => c.name === tag);
          const category = settings.categories.find(c => c.path === enCategory?.path);
          console.log(`DEBUG: Category matching for tag "${tag}":`, { enCategory, category });
          if (category) {
            if (!category.games) {
              category.games = [];
            }
            if(category.games.findIndex((item)=>item.url===game.item.url)==-1){
              category.games.push(game.item);
              console.log(`DEBUG: Added game ${game.item.title} to category ${category.name}`);
            }
          }
        }
      }
      // 补充推荐游戏需要的属性
      for (const gameItem of settings.recommended) {
        if (gameItem.url === game.item.url) {
          gameItem.cover = game.item.cover;
          gameItem.title = game.item.title;
          gameItem.position=game.item.position
          gameItem.visible=game.item.visible
        }
      }
    });
    
  } catch (error) {
    console.error('Failed to load game box settings:', error);
  }
  return settings;
};