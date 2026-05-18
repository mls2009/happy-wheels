# 游戏页面模板使用说明

## 快速添加新游戏

使用这个通用模板，你只需要几个步骤就能添加一个新游戏，自动包含canonical标签和所有SEO优化：

### 1. 复制模板文件

将 `lib/templates/game-page-template.tsx.template` 复制并重命名为：
```
app/[locale]/(public)/games/[your-game-name]/page.tsx
```

或使用命令：
```bash
cp lib/templates/game-page-template.tsx.template app/[locale]/\(public\)/games/[your-game-name]/page.tsx
```

### 2. 创建游戏配置文件

在游戏目录下创建 `config/config.json`：
```json
{
  "name": "Your Game Name",
  "pagePath": "/games/your-game-name",
  "pageName": "your-game-name",
  "gameType": "iframe",
  "gameIframeUrl": "https://example.com/your-game",
  "categories": ["Dash Games"],
  "screenshotUrl": "/games/your-game-name/screenshot.webp"
}
```

### 3. 创建翻译文件

为每种语言创建翻译文件：

**英文版本**: `messages/en/games/your-game-name.json`
```json
{
  "your-game-name": {
    "title": "Your Game Name",
    "description": "Play Your Game Name online for free...",
    "HomeIframe": {
      "title": "Play Your Game Name",
      "description": "...",
      "playGame": "Play Game"
    },
    "HomeFeatures": {
      "gameTitle": "Your Game Name: Epic Adventure"
    }
  }
}
```

**中文版本**: `messages/zh-CN/games/your-game-name.json`
```json
{
  "your-game-name": {
    "title": "你的游戏名称",
    "description": "免费在线玩你的游戏名称...",
    "HomeIframe": {
      "title": "玩你的游戏名称",
      "description": "...",
      "playGame": "开始游戏"
    },
    "HomeFeatures": {
      "gameTitle": "你的游戏名称：史诗冒险"
    }
  }
}
```

### 4. 完成！

就这么简单！新游戏页面会自动包含：

- ✅ **Canonical标签**: 自动生成正确的canonical URL
- ✅ **多语言支持**: 自动支持所有配置的语言
- ✅ **SEO优化**: 包含title、description等元数据
- ✅ **面包屑导航**: 自动显示正确的游戏名称
- ✅ **H1标签**: 自动设置为游戏标题，对SEO可见但视觉隐藏
- ✅ **响应式布局**: 包含所有功能模块
- ✅ **懒加载优化**: Comments、Recommendation等非关键组件延迟加载
- ✅ **性能优化**: 自动应用最佳的加载策略

## 自动生成的URL示例

对于游戏 `your-game-name`，会自动生成：

- **英文页面**: `https://ludostar.pro/games/your-game-name`
- **中文页面**: `https://ludostar.pro/zh-CN/games/your-game-name`
- **Canonical标签**: 自动指向正确的URL

## 通用函数说明

### `generateGameMetadata()`

位置：`lib/utils/game-metadata.ts`

这个函数会自动：
- 从配置文件读取游戏信息
- 生成正确的canonical URL
- 设置多语言alternates
- 处理title和description翻译

### 文件结构

```
games/your-game-name/
├── page.tsx                    # 从模板复制（.template重命名为.tsx）
├── config/
│   └── config.json            # 游戏配置
└── features/                   # 可选的自定义功能文档
    ├── en.mdx
    └── zh-CN.mdx
```

## 性能优化特性

模板已内置以下性能优化：

- **懒加载组件**: Comments、RelatedVideo、Recommendation等非关键组件使用动态导入
- **加载骨架屏**: 为懒加载组件提供优雅的loading状态
- **代码分割**: 自动分离非关键代码，提升首屏加载速度
- **关键路径优化**: 游戏核心功能（iframe、控制按钮）优先加载

## 注意事项

1. 游戏名称（pageName）必须与目录名和翻译文件名保持一致
2. pagePath 必须包含完整的路径，如 "/games/your-game-name"
3. 确保在所有支持的语言中都创建了翻译文件
4. screenshot 图片建议放在 `public/games/your-game-name/` 目录下

**无需修改代码**，模板是开箱即用的！每次添加新游戏时，你只需要复制模板、配置JSON文件和创建翻译文件即可，所有的canonical标签、SEO优化和性能优化都会自动处理！