// 预生成的features内容映射
// 在构建时静态生成，确保在无服务器环境中可用

// 尝试导入预生成的features数据
let preGeneratedFeaturesData: {
  featuresContentMap: Record<string, string>;
  gameFeaturesContentMap: Record<string, Record<string, string>>;
} | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  preGeneratedFeaturesData = require('@/lib/config/generated-features-data.json');
  console.log('✅ 成功加载预生成的features数据');
} catch {
  console.warn('⚠️  预生成的features数据不存在，将尝试运行时加载');
}

// 如果预生成数据不可用，回退到运行时加载
const runtimeFeaturesContentMap: Record<string, string> = {};
const runtimeGameFeaturesContentMap: Record<string, Record<string, string>> = {};

if (!preGeneratedFeaturesData) {
  // 运行时加载逻辑（开发环境回退）
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('fs');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require('path');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const matter = require('gray-matter');

    const supportedLocales = [
      'en', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'ja', 'ko', 'pt', 'pt-BR',
      'ru', 'id', 'vi', 'th', 'tr', 'it', 'bn', 'uk'
    ];

    // 加载首页features文件
    supportedLocales.forEach(locale => {
      try {
        const featuresFile = path.join(process.cwd(), 'app', '[locale]', '(public)', 'config', 'features', `${locale}.mdx`);
        if (fs.existsSync(featuresFile)) {
          const fileContent = fs.readFileSync(featuresFile, 'utf8');
          const { content } = matter(fileContent);
          runtimeFeaturesContentMap[locale] = content;
          console.log(`✅ 运行时加载首页features内容: ${locale}.mdx`);
        }
      } catch (error) {
        console.log(`⚠️  无法运行时加载首页features内容: ${locale}.mdx`, error);
      }
    });

    // 加载游戏features文件
    const gamesDir = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games');
    if (fs.existsSync(gamesDir)) {
      const gameNames = fs.readdirSync(gamesDir, { withFileTypes: true })
        .filter((d: any) => d.isDirectory())
        .map((d: any) => d.name)
        .filter((name: string) => name !== '[game]');

      gameNames.forEach((gameName: string) => {
        runtimeGameFeaturesContentMap[gameName] = {};
        supportedLocales.forEach(locale => {
          try {
            const gameFeatureFile = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games', gameName, 'config', 'features', `${locale}.mdx`);
            if (fs.existsSync(gameFeatureFile)) {
              const fileContent = fs.readFileSync(gameFeatureFile, 'utf8');
              const { content } = matter(fileContent);
              runtimeGameFeaturesContentMap[gameName][locale] = content;
              console.log(`✅ 运行时加载游戏features内容: ${gameName}/${locale}.mdx`);
            }
          } catch (error) {
            console.log(`⚠️  无法运行时加载游戏features内容: ${gameName}/${locale}.mdx`, error);
          }
        });
      });
    }
  } catch (error) {
    console.error('⚠️  运行时features加载失败:', error);
  }
}

export function getFeaturesContent(locale: string): string | null {
  if (preGeneratedFeaturesData) {
    return preGeneratedFeaturesData.featuresContentMap[locale] || null;
  }
  return runtimeFeaturesContentMap[locale] || null;
}

export function getGameFeaturesContent(gameName: string, locale: string): string | null {
  if (preGeneratedFeaturesData) {
    return preGeneratedFeaturesData.gameFeaturesContentMap[gameName]?.[locale] || null;
  }
  return runtimeGameFeaturesContentMap[gameName]?.[locale] || null;
}