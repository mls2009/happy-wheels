const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

// 生成features内容映射文件
function generateFeaturesContent() {
  const featuresContentMap = {};
  const gameFeaturesContentMap = {};

  // 支持的语言列表
  const supportedLocales = [
    'en', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'ja', 'ko', 'pt', 'pt-BR',
    'ru', 'id', 'vi', 'th', 'tr', 'it', 'bn', 'uk'
  ];

  console.log('🎯 开始生成features内容映射...');

  // 加载首页features文件
  supportedLocales.forEach(locale => {
    try {
      const featuresFile = path.join(process.cwd(), 'app', '[locale]', '(public)', 'config', 'features', `${locale}.mdx`);
      if (fs.existsSync(featuresFile)) {
        const fileContent = fs.readFileSync(featuresFile, 'utf8');
        const { content } = matter(fileContent);
        featuresContentMap[locale] = content;
        console.log(`✅ 加载首页features内容: ${locale}.mdx`);
      }
    } catch (error) {
      console.log(`⚠️  无法加载首页features内容: ${locale}.mdx`, error.message);
    }
  });

  // 加载游戏features文件
  try {
    const gamesDir = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games');
    if (fs.existsSync(gamesDir)) {
      const gameNames = fs.readdirSync(gamesDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)
        .filter(name => name !== '[game]');

      gameNames.forEach(gameName => {
        gameFeaturesContentMap[gameName] = {};
        supportedLocales.forEach(locale => {
          try {
            const gameFeatureFile = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games', gameName, 'config', 'features', `${locale}.mdx`);
            if (fs.existsSync(gameFeatureFile)) {
              const fileContent = fs.readFileSync(gameFeatureFile, 'utf8');
              const { content } = matter(fileContent);
              gameFeaturesContentMap[gameName][locale] = content;
              console.log(`✅ 加载游戏features内容: ${gameName}/${locale}.mdx`);
            }
          } catch (error) {
            console.log(`⚠️  无法加载游戏features内容: ${gameName}/${locale}.mdx`, error.message);
          }
        });
      });
    }
  } catch (error) {
    console.log('⚠️  无法扫描游戏目录:', error.message);
  }

  // 生成静态数据文件
  const outputData = {
    featuresContentMap,
    gameFeaturesContentMap,
    generatedAt: new Date().toISOString(),
    version: '1.0.0'
  };

  const outputPath = path.join(process.cwd(), 'lib', 'config', 'generated-features-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(outputData, null, 2));
  
  console.log(`🎉 Features内容映射生成完成!`);
  console.log(`📄 输出文件: ${outputPath}`);
  console.log(`📊 首页features数: ${Object.keys(featuresContentMap).length}`);
  console.log(`📊 游戏features数: ${Object.keys(gameFeaturesContentMap).length}`);
}

// 如果直接执行此脚本
if (require.main === module) {
  generateFeaturesContent();
}

module.exports = { generateFeaturesContent };