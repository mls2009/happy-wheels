const fs = require('fs');
const path = require('path');

/**
 * 构建时预生成游戏数据，解决 Vercel 生产环境无法动态读取文件系统的问题
 */
function generateGamesData() {
  console.log('🎮 开始生成游戏数据...');
  
  const gamesDir = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games');
  const outputFile = path.join(process.cwd(), 'lib', 'config', 'generated-games-data.json');
  
  console.log('📁 扫描游戏目录:', gamesDir);
  
  let allGameDirs = [];
  
  try {
    // 列出 games 目录下所有实际游戏目录，跳过动态目录和隐藏目录
    allGameDirs = fs
      .readdirSync(gamesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .filter((name) => name !== '[game]' && !name.startsWith('.'));
    
    console.log('🎯 发现游戏目录:', allGameDirs);
  } catch (error) {
    console.error('❌ 无法读取游戏目录:', error);
    return;
  }
  
  // 收集所有游戏信息
  const allGames = [];
  
  for (const gameSlug of allGameDirs) {
    const gamePath = path.join(gamesDir, gameSlug);
    const siteConfigPath = path.join(gamePath, 'config', 'config.json');

    // 如果 config.json 不存在则跳过，避免 ENOENT
    if (!fs.existsSync(siteConfigPath)) {
      console.warn(`⚠️ 跳过 ${gameSlug}: config.json 不存在`);
      continue;
    }

    try {
      const siteConfig = JSON.parse(fs.readFileSync(siteConfigPath, 'utf-8'));
      
      // 验证必要字段
      if (!siteConfig.pageName || !siteConfig.pagePath) {
        console.warn(`⚠️ 跳过 ${gameSlug}: 缺少必要配置字段`);
        continue;
      }
      
      allGames.push({
        slug: gameSlug,
        config: siteConfig
      });
      
      console.log(`✅ 处理游戏: ${siteConfig.pageName}`);
      
    } catch (err) {
      // 解析失败时跳过该游戏，防止构建中断
      console.warn(`❌ 跳过 ${gameSlug}: ${String(err)}`);
      continue;
    }
  }
  
  // 根据更新时间排序
  allGames.sort((a, b) => {
    const aTime = a.config.updatedTime || a.config.createdTime || '0';
    const bTime = b.config.updatedTime || b.config.createdTime || '0';
    return bTime.localeCompare(aTime); // 倒序排列
  });
  
  // 生成输出数据
  const outputData = {
    generatedAt: new Date().toISOString(),
    totalGames: allGames.length,
    games: allGames
  };
  
  // 确保输出目录存在
  const outputDir = path.dirname(outputFile);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // 写入文件
  fs.writeFileSync(outputFile, JSON.stringify(outputData, null, 2), 'utf-8');
  
  console.log(`🎉 游戏数据生成完成!`);
  console.log(`📄 输出文件: ${outputFile}`);
  console.log(`🎮 总计游戏数: ${allGames.length}`);
  console.log(`📊 游戏列表:`, allGames.map(g => g.config.pageName).join(', '));
}

// 运行脚本
generateGamesData();