# gameTitle 和 whatIsDescription 使用说明

## 📋 概述

在游戏管理器程序中，AI生成的 `gameTitle` 和 `whatIsDescription` 字段在系统的多个位置被使用，用于提供游戏的显示标题和简短描述。

## 🎯 gameTitle 的使用位置

### 1. **Features页面主标题** (`app/[locale]/(public)/views/Features.tsx`)
```tsx
<h1 className="text-xl md:text-5xl font-bold text-left mb-4 md:mb-8 text-feature-title font-leckerli">
  {t('gameTitle')}
</h1>
```
- **作用**: 作为游戏详情页面的主要标题显示
- **显示效果**: 大字体、粗体标题，是页面最显眼的元素

### 2. **Messages配置文件** (`messages/en/games/{slug}.json`)
```json
{
  "HomeFeatures": {
    "gameTitle": "AI生成的游戏标题: 副标题"
  }
}
```
- **作用**: 存储游戏的完整标题，包含副标题
- **格式**: "游戏名称: 吸引人的副标题"

### 3. **游戏页面元数据**
- **作用**: 用于SEO优化，作为页面的主标题
- **影响**: 搜索引擎显示的标题内容

## 🎯 whatIsDescription 的使用位置

### 1. **Features页面游戏描述** (`app/[locale]/(public)/views/Features.tsx`)
```tsx
<SectionWrapper>
  <SmartContent 
    title={t('whatIsTitle')} 
    content={t('whatIsDescription')} 
  />
</SectionWrapper>
```
- **作用**: 在"What is [游戏名称]?"部分显示游戏的简短描述
- **显示效果**: 作为游戏介绍的第一段内容

### 2. **Messages配置文件** (`messages/en/games/{slug}.json`)
```json
{
  "HomeFeatures": {
    "whatIsDescription": "AI生成的游戏概述（约150字符）"
  }
}
```
- **作用**: 存储游戏的核心描述信息
- **要求**: 约150字符，简洁明了地概括游戏特色

## 🔧 在程序中的生成流程

### AI生成部分 (`ai_generate_messages` 函数)
```python
# AI生成的部分
prompt = f"""
请生成以下内容：
3. gameTitle: 游戏标题带副标题
4. whatIsDescription: 游戏概述（约150字符）

输出JSON格式：
{{
  "gameTitle": "{game_data['name']}: 副标题",
  "whatIsDescription": "游戏概述描述"
}}
"""
```

### 机械填写部分 (`create_messages_file` 函数)
```python
messages = {
    slug: {
        "HomeFeatures": {
            "gameTitle": ai_content.get('gameTitle', f"{game_data['name']}: Ultimate Gaming Experience"),
            "whatIsDescription": ai_content.get('whatIsDescription', f"Experience the ultimate {game_data['name']} adventure"),
        }
    }
}
```

## 📊 实际使用示例

### gameTitle 示例
```
原始游戏名: "Jetski Race"
AI生成结果: "Jetski Race: High-Octane Watercraft Racing"
显示位置: 
- 游戏页面大标题
- SEO标题
- 社交分享标题
```

### whatIsDescription 示例
```
原始游戏名: "Jetski Race"
AI生成结果: "High-octane watercraft racing with responsive controls, dynamic water physics, and challenging courses featuring waves, obstacles, and spectacular stunts."
显示位置:
- "What is Jetski Race?" 部分
- 游戏描述卡片
- 预览文本
```

## 🎨 显示效果

### 在游戏页面的实际效果
```
┌─────────────────────────────────────────┐
│ Jetski Race: High-Octane Watercraft Racing │ ← gameTitle
├─────────────────────────────────────────┤
│ What is Jetski Race?                    │
│                                         │
│ High-octane watercraft racing with     │ ← whatIsDescription
│ responsive controls, dynamic water      │
│ physics, and challenging courses...     │
└─────────────────────────────────────────┘
```

## ⚙️ 重要注意事项

1. **字符限制**
   - `gameTitle`: 建议50-80字符，包含副标题
   - `whatIsDescription`: 严格控制在150字符左右

2. **SEO影响**
   - `gameTitle` 直接影响搜索引擎显示的标题
   - `whatIsDescription` 影响页面的描述性内容

3. **用户体验**
   - 两个字段都是用户首先看到的内容
   - 需要足够吸引人且准确描述游戏特色

4. **AI生成质量**
   - 确保AI生成的内容与游戏实际特色匹配
   - 避免过于通用或模糊的描述

## 🔄 修改建议

如果需要调整这些字段的内容：

1. **手动修改**: 直接编辑 `messages/en/games/{slug}.json` 文件
2. **重新生成**: 使用游戏管理器重新添加游戏
3. **批量更新**: 编写脚本批量更新多个游戏的这些字段

---

*这些字段是游戏页面用户体验的核心组成部分，确保它们的质量对提升整体用户体验至关重要。*
