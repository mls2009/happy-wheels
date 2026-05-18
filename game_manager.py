#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Stickman Warriors游戏自动添加工具
作者: AI Assistant
版本: 1.0.0
"""

import json
import os
import re
import logging
import requests
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Any, Optional
from openai import OpenAI
import tkinter as tk
from tkinter import ttk, messagebox, scrolledtext, filedialog
import threading

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('game_manager.log', encoding='utf-8'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class GameManager:
    """游戏管理器核心类"""
    
    def __init__(self, api_key: str, test_mode: bool = False):
        self.api_key = api_key
        self.test_mode = test_mode
        self.client = OpenAI(
            api_key=api_key, 
            base_url="https://api.deepseek.com"
        )
        
        # 自动检测项目根目录路径
        self.root_path = self._find_project_root()
        
        # 关键文件路径
        self.paths = {
            'games_manifest': self.root_path / "lib/config/games-manifest.json",
            'games_generated': self.root_path / "lib/generated/games.manifest.json", 
            'game_messages': self.root_path / "lib/config/game-page-messages.json",
            'generated_data': self.root_path / "lib/config/generated-games-data.json",
            'game_box': self.root_path / "resources/game-box/en.json",
            'recommendation': self.root_path / "resources/recommendation/en.json"
        }
        
        if self.test_mode:
            logger.info("🧪 测试模式已启用 - 不会实际修改文件，仅显示预期操作")
    
    def _find_project_root(self) -> Path:
        """自动检测项目根目录"""
        current_path = Path.cwd()
        
        # 检查标志性文件来确定项目根目录
        project_markers = [
            "package.json",
            "next.config.ts", 
            "lib/config/site.json",
            "resources/game-box/en.json"
        ]
        
        # 从当前目录开始向上查找
        for path in [current_path] + list(current_path.parents):
            # 检查是否包含项目标志文件
            if any((path / marker).exists() for marker in project_markers):
                logger.info(f"✅ 检测到项目根目录: {path}")
                return path
        
        # 如果没找到，检查当前目录是否就是项目目录
        if (current_path / "lib").exists() and (current_path / "resources").exists():
            logger.info(f"✅ 使用当前目录作为项目根目录: {current_path}")
            return current_path
        
        # 最后尝试查找包含游戏管理器的目录
        script_dir = Path(__file__).parent
        if any((script_dir / marker).exists() for marker in project_markers):
            logger.info(f"✅ 使用脚本所在目录作为项目根目录: {script_dir}")
            return script_dir
        
        # 如果都没找到，使用当前目录并警告
        logger.warning(f"⚠️ 未能自动检测项目根目录，使用当前目录: {current_path}")
        return current_path
    
    def _log_file_operation(self, operation: str, file_path: str, content: str = "", action: str = ""):
        """记录文件操作日志（测试模式专用）"""
        if self.test_mode:
            logger.info(f"🔧 [{operation}] {file_path}")
            if action:
                logger.info(f"   📝 操作: {action}")
            if content and len(content) < 500:
                logger.info(f"   📄 内容预览:\n{content}")
            elif content:
                logger.info(f"   📄 内容长度: {len(content)} 字符")
            logger.info("   " + "="*50)
    
    def _create_directory(self, dir_path: str) -> bool:
        """创建目录（支持测试模式）"""
        if self.test_mode:
            self._log_file_operation("创建目录", dir_path, action="创建目录结构")
            return True
        else:
            try:
                Path(dir_path).mkdir(parents=True, exist_ok=True)
                logger.info(f"创建目录: {dir_path}")
                return True
            except Exception as e:
                logger.error(f"创建目录失败 {dir_path}: {e}")
                return False
    
    def _write_file(self, file_path: str, content: str, encoding: str = 'utf-8') -> bool:
        """写入文件（支持测试模式）"""
        if self.test_mode:
            self._log_file_operation("写入文件", file_path, content, f"写入文件内容 (编码: {encoding})")
            return True
        else:
            try:
                with open(file_path, 'w', encoding=encoding) as f:
                    f.write(content)
                logger.info(f"创建文件: {file_path}")
                return True
            except Exception as e:
                logger.error(f"创建文件失败 {file_path}: {e}")
                return False
    
    def _update_json_file(self, file_path: str, data: dict, operation_desc: str = "") -> bool:
        """更新JSON文件（支持测试模式）"""
        if self.test_mode:
            content = json.dumps(data, indent=2, ensure_ascii=False)
            self._log_file_operation("更新JSON", file_path, content, operation_desc or "更新JSON文件内容")
            return True
        else:
            try:
                full_path = self.root_path / file_path if not Path(file_path).is_absolute() else Path(file_path)
                with open(full_path, 'w', encoding='utf-8') as f:
                    json.dump(data, f, indent=2, ensure_ascii=False)
                logger.info(f"更新文件: {file_path}")
                return True
            except Exception as e:
                logger.error(f"更新文件失败 {file_path}: {e}")
                return False
    
    def _append_to_json_array(self, file_path: str, new_item: dict, operation_desc: str = "") -> bool:
        """向JSON数组文件添加新项目（支持测试模式）"""
        if self.test_mode:
            item_content = json.dumps(new_item, indent=2, ensure_ascii=False)
            self._log_file_operation("追加到JSON数组", file_path, item_content, 
                                   operation_desc or f"向数组添加新项目")
            return True
        else:
            try:
                full_path = self.root_path / file_path if not Path(file_path).is_absolute() else Path(file_path)
                with open(full_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                
                if isinstance(data, list):
                    data.append(new_item)
                else:
                    logger.error(f"文件不是JSON数组格式: {file_path}")
                    return False
                
                with open(full_path, 'w', encoding='utf-8') as f:
                    json.dump(data, f, indent=2, ensure_ascii=False)
                    
                logger.info(f"追加到文件: {file_path}")
                return True
            except Exception as e:
                logger.error(f"追加到文件失败 {file_path}: {e}")
                return False
    
    def _update_nested_json(self, file_path: str, update_func, operation_desc: str = "") -> bool:
        """更新嵌套JSON文件（支持测试模式）"""
        if self.test_mode:
            # 对于测试模式，我们需要模拟读取现有文件然后应用更新
            self._log_file_operation("更新嵌套JSON", file_path, 
                                   action=operation_desc or "执行复杂的JSON更新操作")
            return True
        else:
            try:
                full_path = self.root_path / file_path if not Path(file_path).is_absolute() else Path(file_path)
                
                # 读取现有数据
                with open(full_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                
                # 应用更新函数
                updated_data = update_func(data)
                
                # 写回文件
                with open(full_path, 'w', encoding='utf-8') as f:
                    json.dump(updated_data, f, indent=2, ensure_ascii=False)
                    
                logger.info(f"更新嵌套JSON文件: {file_path}")
                return True
            except Exception as e:
                logger.error(f"更新嵌套JSON文件失败 {file_path}: {e}")
                return False
        
    def generate_slug(self, name: str, custom_slug: str = "") -> str:
        """生成URL友好的slug"""
        if custom_slug.strip():
            # 如果提供了自定义slug，直接使用
            slug = re.sub(r'[^a-zA-Z0-9\s-]', '', custom_slug.lower())
            slug = re.sub(r'\s+', '-', slug.strip())
            return slug
        else:
            # 自动生成slug
            slug = re.sub(r'[^a-zA-Z0-9\s-]', '', name.lower())
            slug = re.sub(r'\s+', '-', slug.strip())
            return slug
    
    def create_directory_structure(self, slug: str) -> bool:
        """创建游戏目录结构"""
        try:
            directories = [
                f"app/[locale]/(public)/games/{slug}/config/features",
                f"app/[locale]/(public)/games/{slug}/config/faqs",
                f"public/games/{slug}"
            ]
            
            for directory in directories:
                if not self._create_directory(directory):
                    return False
                
            return True
        except Exception as e:
            logger.error(f"创建目录结构失败: {e}")
            return False
    
    def download_screenshot(self, screenshot_url: str, slug: str) -> str | bool:
        """下载游戏截图"""
        try:
            # 根据URL判断文件扩展名
            if screenshot_url.lower().endswith('.png'):
                screenshot_ext = '.png'
            elif screenshot_url.lower().endswith('.webp'):
                screenshot_ext = '.webp'
            elif screenshot_url.lower().endswith('.jpg') or screenshot_url.lower().endswith('.jpeg'):
                screenshot_ext = '.webp'  # 统一转换为webp
            else:
                screenshot_ext = '.webp'  # 默认使用webp
                
            screenshot_path = f"public/games/{slug}/screenshot{screenshot_ext}"
            
            if self.test_mode:
                self._log_file_operation("下载截图", screenshot_path, 
                                       action=f"从 {screenshot_url} 下载截图，扩展名: {screenshot_ext}")
                return screenshot_ext
            else:
                full_path = self.root_path / screenshot_path
                response = requests.get(screenshot_url, timeout=30)
                response.raise_for_status()
                
                with open(full_path, 'wb') as f:
                    f.write(response.content)
                    
                logger.info(f"截图下载成功: {screenshot_path}")
                return screenshot_ext
        except Exception as e:
            logger.error(f"下载截图失败: {e}")
            return False
    
    def get_category_paths(self, categories: List[str]) -> List[Dict[str, str]]:
        """获取分类对应的路径，使用与系统一致的逻辑"""
        result = []
        
        # 先尝试从实际的分类配置中获取
        try:
            with open(self.paths['game_box'], 'r', encoding='utf-8') as f:
                game_box_config = json.load(f)
                category_configs = game_box_config.get('categories', [])
                
                # 创建名称到路径的映射
                name_to_path = {}
                for cat_config in category_configs:
                    name_to_path[cat_config['name']] = cat_config['path']
                
                # 为每个分类生成路径
                for category in categories:
                    if category in name_to_path:
                        # 如果在配置中找到，使用配置的路径
                        path = name_to_path[category]
                    else:
                        # 如果没找到，使用与Breadcrumb.tsx相同的逻辑
                        # 使用与Breadcrumb.tsx相同的逻辑: `/c/${categoryName.toLowerCase().replace(/\s+/g, '-')}`
                        path = f"/c/{category.lower().replace(' ', '-')}"
                    
                    result.append({'name': category, 'path': path})
                    
        except Exception as e:
            logger.warning(f"无法读取分类配置，使用默认逻辑: {e}")
            # 如果无法读取配置，使用默认逻辑
            for category in categories:
                path = f"/c/{category.lower().replace(' ', '-').replace('games', '').strip('-')}"
                result.append({'name': category, 'path': path})
        
        return result

    def ai_generate_features(self, game_data: Dict[str, Any]) -> str:
        """使用AI生成特征内容"""
        try:
            # 获取分类路径信息
            category_info = self.get_category_paths(game_data['categories'])
            category_links = []
            for cat in category_info:
                category_links.append(f"[{cat['name']}]({cat['path']})")
            category_text = ", ".join(category_links)
            
            prompt = f"""
Please generate a complete MDX format game feature file based on the following game information:

Game Name: {game_data['name']}
Game Introduction: {game_data.get('custom_features', '')}
Game Categories: {', '.join(game_data['categories'])}

Requirements:
1. Follow the format template exactly
2. Content length should be at least 1000 characters
3. Game name keyword frequency should be around 5%
4. Content should be original and engaging

Format Template:
# {game_data['name']}: [Subtitle]

## What Is {game_data['name']}?
[Game overview content, including game features and highlights]

## How to Play {game_data['name']}?
**Objective & Strategy**
[Objective and strategy explanation]

**Movement Controls**
[Control instructions]

## High Score & Winning Strategies
[Advanced strategy content, including specific techniques]

## Why You Should Play {game_data['name']}?
[Why choose this game, introduce game features]

Discover more exciting games in {category_text}

IMPORTANT: Please respond in English ONLY. Follow the format template exactly.
"""
            
            response = self.client.chat.completions.create(
                model="deepseek-chat",
                messages=[
                    {"role": "system", "content": "You are a professional game content writer. Create engaging, SEO-optimized game descriptions in English ONLY. Always respond in English."},
                    {"role": "user", "content": prompt}
                ],
                stream=False
            )
            
            content = response.choices[0].message.content
            logger.info(f"AI生成特征内容成功，长度: {len(content)} 字符")
            logger.info(f"AI特征内容详情:\n{content}")
            return content
            
        except Exception as e:
            logger.error(f"AI生成特征内容失败: {e}")
            return ""
    
    def ai_generate_faqs(self, game_data: Dict[str, Any]) -> List[Dict[str, str]]:
        """使用AI生成FAQ内容"""
        try:
            prompt = f"""
Please generate 6 FAQ question-answer pairs based on the following game information:

Game Name: {game_data['name']}
FAQ Original Content: {game_data.get('faqs_content', '')}

Requirements:
1. Generate 6 question-answer pairs
2. Questions should be specific and practical
3. Answers should be detailed and helpful
4. Output in JSON array format

Format example:
[
  {{"question":"Can I play {game_data['name']} with friends in multiplayer mode?","answer":"Specific multiplayer mode explanation"}},
  {{"question":"What are the best strategies for winning in {game_data['name']}?","answer":"Winning strategy explanation"}},
  {{"question":"What is the goal of the game?","answer":"Game objective explanation"}},
  {{"question":"Is this game free to play?","answer":"Yes. {game_data['name']} is free to play on browsers."}},
  {{"question":"Do I need to download or install anything to play {game_data['name']}?","answer":"No download is required for browser play."}},
  {{"question":"Is {game_data['name']} suitable for beginners?","answer":"Beginner suitability explanation"}}
]

IMPORTANT: Please respond in English ONLY. Output JSON array directly, no other text.
"""
            
            response = self.client.chat.completions.create(
                model="deepseek-chat",
                messages=[
                    {"role": "system", "content": "You are a professional game content writer. Generate FAQ content in valid JSON format in English ONLY. Always respond in English."},
                    {"role": "user", "content": prompt}
                ],
                stream=False
            )
            
            content = response.choices[0].message.content
            logger.info(f"AI生成FAQ原始响应: {content}")
            
            # 提取JSON部分
            json_match = re.search(r'\[.*\]', content, re.DOTALL)
            if json_match:
                faqs = json.loads(json_match.group())
                logger.info(f"AI生成FAQ成功，数量: {len(faqs)}")
                logger.info(f"FAQ详细内容: {faqs}")
                return faqs
            else:
                logger.error("AI生成的FAQ内容格式不正确")
                logger.error(f"无法解析的FAQ响应: {content}")
                return []
            
        except Exception as e:
            logger.error(f"AI生成FAQ失败: {e}")
            return []
    
    def ai_generate_messages(self, game_data: Dict[str, Any]) -> Dict[str, Any]:
        """使用AI生成部分消息内容（只生成需要AI的部分）"""
        try:
            slug = self.generate_slug(game_data['name'])
            
            # AI generation part
            prompt = f"""
Please generate basic game description information based on the following game details:

Game Name: {game_data['name']}
Game Features: {game_data.get('custom_features', '')}

Please generate the following content:
1. slogan: Brief game slogan (about 50 characters)
2. description: SEO description (about 160 characters, including core keywords)
3. gameTitle: Game title with game type (format: "{game_data['name']} | Game Genre")
4. whatIsDescription: Game overview (about 150 characters)

Output JSON format:
{{
  "slogan": "Brief engaging slogan",
  "description": "Detailed SEO description",
  "gameTitle": "{game_data['name']} | Game Genre",
  "whatIsDescription": "Game overview description"
}}

IMPORTANT: Please respond in English ONLY. Output JSON directly, no other text.
"""
            
            response = self.client.chat.completions.create(
                model="deepseek-chat",
                messages=[
                    {"role": "system", "content": "You are a professional game marketing writer. Generate concise, engaging game descriptions in English ONLY. Always respond in English."},
                    {"role": "user", "content": prompt}
                ],
                stream=False
            )
            
            content = response.choices[0].message.content
            logger.info(f"AI生成消息原始响应: {content}")
            
            json_match = re.search(r'\{.*\}', content, re.DOTALL)
            if json_match:
                ai_content = json.loads(json_match.group())
                logger.info("AI生成消息内容成功")
                logger.info(f"消息详细内容: {ai_content}")
                return ai_content
            else:
                logger.error("AI生成的消息内容格式不正确")
                return {}
            
        except Exception as e:
            logger.error(f"AI生成消息内容失败: {e}")
            return {}
    
    def create_config_json(self, game_data: Dict[str, Any], slug: str, screenshot_ext: str) -> bool:
        """创建config.json文件"""
        try:
            current_time = datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%S.%fZ')[:-3] + 'Z'
            
            config = {
                "name": game_data['name'],
                "pagePath": f"/games/{slug}",
                "pageName": slug,
                "theme": {
                    "headFont": "Arial, sans-serif",
                    "primaryColor": "#ff6b35",
                    "fontColor": "#333333",
                    "backgroundColor": "#ffffff"
                },
                "gameType": "iframe",
                "gameIframeUrl": game_data['iframe_url'],
                "gameRedirectUrl": "",
                "bgType": "iframe",
                "bgImage": "",
                "bgVideo": "",
                "gameDownload": {
                    "showDownloadButton": True,
                    "downloadUrls": {
                        "ios": "",
                        "android": "",
                        "pc": "",
                        "steam": "",
                        "mac": ""
                    }
                },
                "isShowFAQs": True,
                "isShowVideo": False,
                "isShowGuide": True,
                "videos": [],
                "isShowComments": False,
                "isShowTweets": False,
                "useRealTweets": True,
                "tweets": [],
                "comments": [],
                "isShowRecommendation": True,
                "isShowRightGames": True,
                "customizeFeatures": True,
                "screenshotUrl": f"/games/{slug}/screenshot{screenshot_ext}",
                "categories": game_data['categories'],
                "templateType": "single-game",
                "createdTime": current_time,
                "updatedTime": current_time
            }
            
            config_path = f"app/[locale]/(public)/games/{slug}/config/config.json"
            return self._update_json_file(config_path, config, "创建游戏配置文件")
            
        except Exception as e:
            logger.error(f"创建config.json失败: {e}")
            return False
    
    def create_features_file(self, content: str, slug: str) -> bool:
        """创建features文件"""
        try:
            features_path = f"app/[locale]/(public)/games/{slug}/config/features/en.mdx"
            return self._write_file(features_path, content)
            
        except Exception as e:
            logger.error(f"创建features文件失败: {e}")
            return False
    
    def create_faqs_file(self, faqs: List[Dict[str, str]], slug: str) -> bool:
        """创建FAQs文件"""
        try:
            faqs_path = f"app/[locale]/(public)/games/{slug}/config/faqs/en.json"
            return self._update_json_file(faqs_path, faqs, "创建FAQ文件")
            
        except Exception as e:
            logger.error(f"创建FAQs文件失败: {e}")
            return False
    
    def create_messages_file(self, game_data: Dict[str, Any], ai_content: Dict[str, Any], ai_faqs: List[Dict[str, str]], slug: str) -> bool:
        """创建messages文件（结合AI生成内容和机械填写内容）"""
        try:
            # 机械填写的固定内容
            messages = {
                slug: {
                    "title": ai_content.get('gameTitle', f"{game_data['name']} | Game"),
                    "slogan": ai_content.get('slogan', f"Experience the thrill of {game_data['name']}"),
                    "description": ai_content.get('description', f"Play {game_data['name']} online for free"),
                    "Loading": {
                        "title": f"Loading {game_data['name']}..."
                    },
                    "loadingTitle": f"Loading {game_data['name']}...",
                    "Navbar": {
                        "title": "Nav"
                    },
                    "Common": {
                        "createAt": "Create At",
                        "guide": "Guide",
                        "privacyPolicy": "Privacy Policy",
                        "termsOfServices": "Terms of Services",
                        "text": "Content",
                        "help": "Help",
                        "friendlyLinks": "Friendly Links",
                        "articleList": "Article List",
                        "home": "Home",
                        "next": "Next",
                        "previous": "Previous"
                    },
                    "HomeIframe": {
                        "title": f"Play {game_data['name']}",
                        "description": ai_content.get('slogan', f"Enjoy this exciting {game_data['name']} game"),
                        "iframeTitle": "Game Preview",
                        "fullscreenButton": "Fullscreen",
                        "shareButton": "Share",
                        "urlCopied": "URL copied to clipboard!",
                        "downloadGame": "Download Game",
                        "playGame": "Play Game"
                    },
                    "HomeFeatures": {
                                                 "gameTitle": ai_content.get('gameTitle', f"{game_data['name']} | Game"),
                        "whatIsTitle": f"What is {game_data['name']}?",
                        "whatIsDescription": ai_content.get('whatIsDescription', f"Experience the ultimate {game_data['name']} adventure"),
                        "howToPlayTitle": f"How to Play {game_data['name']}",
                        "howToPlayStep1": "Launch the Game: Access it online and get started instantly.",
                        "howToPlayStep2": "Master the Controls: Learn the intuitive control system.",
                        "howToPlayStep3": "Achieve Victory: Complete challenges and reach new heights.",
                        "keyFeaturesTitle": f"Key Features of {game_data['name']}",
                        "feature1Title": "Engaging Gameplay",
                        "feature1Description": "Experience immersive and challenging gameplay mechanics.",
                        "feature2Title": "Stunning Graphics",
                        "feature2Description": "Enjoy high-quality visuals and smooth animations.",
                        "feature3Title": "Progressive Difficulty",
                        "feature3Description": "Master increasingly challenging levels and obstacles.",
                        "feature4Title": "Free to Play",
                        "feature4Description": "Enjoy unlimited gaming challenges and entertainment without restrictions."
                    },
                    "HomeFAQs": {
                        "title": f"FAQs about {game_data['name']}"
                    },
                    "HomeRelatedVideo": {
                        "title": "Game Video"
                    },
                    "HomeRecommendation": {
                        "title": "Recommends"
                    },
                    "HomeComments": {
                        "title": f"Comments on {game_data['name']}"
                    },
                    "GamePage": {
                        "title": "All Games",
                        "description": "All Games",
                        "games": "Games"
                    },
                    "CategoryPage": {
                        "categories": "Categories",
                        "noCategories": "No categories found",
                        "viewMore": "View More",
                        "page": "Page"
                    },
                    "faqs": ai_faqs if ai_faqs else [
                        {
                            "question": f"How do I control my player in {game_data['name']}?",
                            "answer": "Use the intuitive control system to navigate and interact with the game environment."
                        },
                        {
                            "question": f"What are the best strategies for winning in {game_data['name']}?",
                            "answer": "Practice consistently, learn the game mechanics, and adapt your strategy to each challenge."
                        },
                        {
                            "question": f"Can I customize my player in {game_data['name']}?",
                            "answer": "The game offers various customization options to personalize your gaming experience."
                        },
                        {
                            "question": f"Does {game_data['name']} support multiplayer modes?",
                            "answer": "Check the game's features for multiplayer capabilities and social gaming options."
                        },
                        {
                            "question": f"Is {game_data['name']} suitable for beginners?",
                            "answer": "Yes, the game is designed to be accessible for players of all skill levels."
                        }
                    ]
                }
            }
            
            messages_path = f"messages/en/games/{slug}.json"
            return self._update_json_file(messages_path, messages, "创建游戏消息文件")
            
        except Exception as e:
            logger.error(f"创建messages文件失败: {e}")
            return False
    
    def update_games_manifest(self, game_data: Dict[str, Any], slug: str, screenshot_ext: str) -> bool:
        """更新games-manifest.json"""
        try:
            new_game = {
                "slug": slug,
                "pageName": slug,
                "name": game_data['name'],
                "categories": game_data['categories'],
                "screenshotUrl": f"/games/{slug}/screenshot{screenshot_ext}"
            }
            
            return self._append_to_json_array(str(self.paths['games_manifest']), new_game, 
                                            "添加游戏到games-manifest.json")
            
        except Exception as e:
            logger.error(f"更新games-manifest.json失败: {e}")
            return False
    
    def update_games_generated(self, game_data: Dict[str, Any], slug: str, screenshot_ext: str) -> bool:
        """更新games.manifest.json"""
        try:
            current_time = datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%S.%fZ')[:-3] + 'Z'
            
            new_game = {
                "slug": slug,
                "name": game_data['name'],
                "pageName": slug,
                "categories": game_data['categories'],
                "screenshotUrl": f"/games/{slug}/screenshot{screenshot_ext}",
                "iframeUrl": game_data['iframe_url'],
                "createdTime": current_time,
                "updatedTime": current_time
            }
            
            return self._append_to_json_array(str(self.paths['games_generated']), new_game, 
                                            "添加游戏到games.manifest.json")
            
        except Exception as e:
            logger.error(f"更新games.manifest.json失败: {e}")
            return False
    
    def update_game_messages(self, slug: str) -> bool:
        """更新game-page-messages.json"""
        def update_func(messages):
            if "en" not in messages:
                messages["en"] = []
            
            new_message = f"/games/{slug}.json"
            if new_message not in messages["en"]:
                messages["en"].append(new_message)
            
            return messages
        
        try:
            return self._update_nested_json(str(self.paths['game_messages']), update_func, 
                                          f"添加消息文件路径: /games/{slug}.json")
        except Exception as e:
            logger.error(f"更新game-page-messages.json失败: {e}")
            return False
    
    def update_generated_data(self, game_data: Dict[str, Any], slug: str, screenshot_ext: str) -> bool:
        """更新generated-games-data.json"""
        def update_func(data):
            current_time = datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%S.%fZ')[:-3] + 'Z'
            
            # 更新总游戏数
            data["totalGames"] = data.get("totalGames", 0) + 1
            data["generatedAt"] = current_time
            
            # 添加新游戏配置 - 正确的结构应该包含slug和config
            new_game_data = {
                "slug": slug,
                "config": {
                    "name": game_data['name'],
                    "pagePath": f"/games/{slug}",
                    "pageName": slug,
                    "theme": {
                        "headFont": "Arial, sans-serif",
                        "primaryColor": "#ff6b35",
                        "fontColor": "#333333",
                        "backgroundColor": "#ffffff"
                    },
                    "gameType": "iframe",
                    "gameIframeUrl": game_data['iframe_url'],
                    "gameRedirectUrl": "",
                    "bgType": "iframe",
                    "bgImage": "",
                    "bgVideo": "",
                    "gameDownload": {
                        "showDownloadButton": True,
                        "downloadUrls": {
                            "ios": "",
                            "android": "",
                            "pc": "",
                            "steam": "",
                            "mac": ""
                        }
                    },
                    "isShowFAQs": True,
                    "isShowVideo": False,
                    "isShowGuide": True,
                    "videos": [],
                    "isShowComments": False,
                    "isShowTweets": False,
                    "useRealTweets": True,
                    "tweets": [],
                    "comments": [],
                    "isShowRecommendation": True,
                    "isShowRightGames": True,
                    "customizeFeatures": True,
                    "screenshotUrl": f"/games/{slug}/screenshot{screenshot_ext}",
                    "categories": game_data['categories'],
                    "templateType": "single-game",
                    "createdTime": current_time,
                    "updatedTime": current_time
                }
            }
            
            data["games"].append(new_game_data)
            
            return data
        
        try:
            return self._update_nested_json(str(self.paths['generated_data']), update_func, 
                                          f"添加游戏到generated-games-data.json并更新总数")
        except Exception as e:
            logger.error(f"更新generated-games-data.json失败: {e}")
            return False
    
    def update_recommendations(self, game_data: Dict[str, Any], slug: str, screenshot_ext: str) -> bool:
        """更新推荐配置"""
        if not game_data.get('is_recommended', False):
            return True
            
        try:
            new_recommendation = {
                "title": game_data['name'],
                "cover": f"/games/{slug}/screenshot{screenshot_ext}",
                "url": f"/games/{slug}",
                "category": "",
                "visible": True,
                "position": "bottom"
            }
            
            # 更新game-box推荐
            def update_game_box(game_box):
                game_box["recommended"].append(new_recommendation)
                return game_box
                
            success1 = self._update_nested_json(str(self.paths['game_box']), update_game_box, 
                                              f"添加{game_data['name']}到首页推荐")
            
            # 更新recommendation推荐  
            success2 = self._append_to_json_array(str(self.paths['recommendation']), new_recommendation,
                                                 f"添加{game_data['name']}到详情页推荐")
            
            return success1 and success2
            
        except Exception as e:
            logger.error(f"更新推荐配置失败: {e}")
            return False
    
    def extract_iframe_url(self, iframe_input: str) -> str:
        """从iframe标签中提取URL或直接返回URL"""
        iframe_input = iframe_input.strip()
        
        # 检查是否是iframe标签格式
        if iframe_input.startswith('<iframe') and 'src=' in iframe_input:
            import re
            # 使用正则表达式提取src属性的值
            match = re.search(r'src=["\'](.*?)["\']', iframe_input)
            if match:
                extracted_url = match.group(1)
                logger.info(f"从iframe标签提取URL: {extracted_url}")
                return extracted_url
            else:
                logger.warning("无法从iframe标签中提取URL，使用原始输入")
                return iframe_input
        else:
            # 直接是URL格式
            return iframe_input

    def add_game(self, game_data: Dict[str, Any]) -> bool:
        """主流程：添加游戏"""
        try:
            # 处理iframe URL格式
            game_data['iframe_url'] = self.extract_iframe_url(game_data['iframe_url'])
            
            slug = self.generate_slug(game_data['name'], game_data.get('custom_slug', ''))
            logger.info(f"开始添加游戏: {game_data['name']} (slug: {slug})")
            
            # 1. 创建目录结构
            if not self.create_directory_structure(slug):
                return False
            
            # 2. 下载截图
            screenshot_ext = self.download_screenshot(game_data['screenshot_url'], slug)
            if not screenshot_ext:
                return False
            
            # 3. AI生成内容
            logger.info("开始AI内容生成...")
            features_content = self.ai_generate_features(game_data)
            faqs_content = self.ai_generate_faqs(game_data)
            ai_messages = self.ai_generate_messages(game_data)
            
            if not features_content or not faqs_content:
                logger.error("AI内容生成失败")
                return False
            
            # 4. 创建文件
            if not self.create_features_file(features_content, slug):
                return False
            if not self.create_faqs_file(faqs_content, slug):
                return False
            if not self.create_messages_file(game_data, ai_messages, faqs_content, slug):
                return False
            if not self.create_config_json(game_data, slug, screenshot_ext):
                return False
            
            # 5. 更新系统配置
            if not self.update_games_manifest(game_data, slug, screenshot_ext):
                return False
            if not self.update_games_generated(game_data, slug, screenshot_ext):
                return False
            if not self.update_game_messages(slug):
                return False
            if not self.update_generated_data(game_data, slug, screenshot_ext):
                return False
            
            # 6. 更新推荐配置
            if not self.update_recommendations(game_data, slug, screenshot_ext):
                return False
            
            logger.info(f"游戏添加成功: {game_data['name']}")
            return True
            
        except Exception as e:
            logger.error(f"添加游戏失败: {e}")
            return False


class GameManagerGUI:
    """图形界面类"""
    
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Egg Dash 游戏管理器 v1.0.0")
        self.root.geometry("800x900")
        self.root.configure(bg='#f0f0f0')
        
        # API Key
        self.api_key = "sk-8ffe1bc66afd405188ef3dbc616e6a41"
        self.test_mode = tk.BooleanVar()
        self.game_manager = GameManager(self.api_key, self.test_mode.get())
        
        self.setup_ui()
        
    def setup_ui(self):
        """设置界面"""
        # 主标题
        title_frame = tk.Frame(self.root, bg='#2c3e50', height=60)
        title_frame.pack(fill=tk.X, padx=10, pady=(10, 5))
        title_frame.pack_propagate(False)
        
        title_label = tk.Label(title_frame, text="🎮 Egg Dash 游戏管理器", 
                              font=("Arial", 16, "bold"), 
                              bg='#2c3e50', fg='white')
        title_label.pack(pady=15)
        
        # 创建Notebook
        notebook = ttk.Notebook(self.root)
        notebook.pack(fill=tk.BOTH, expand=True, padx=10, pady=5)
        
        # 添加游戏选项卡
        add_game_frame = ttk.Frame(notebook)
        notebook.add(add_game_frame, text="添加游戏")
        
        # 日志选项卡
        log_frame = ttk.Frame(notebook)
        notebook.add(log_frame, text="运行日志")
        
        self.setup_add_game_tab(add_game_frame)
        self.setup_log_tab(log_frame)
        
    def setup_add_game_tab(self, parent):
        """设置添加游戏选项卡"""
        # 滚动区域
        canvas = tk.Canvas(parent)
        scrollbar = ttk.Scrollbar(parent, orient="vertical", command=canvas.yview)
        scrollable_frame = ttk.Frame(canvas)
        
        scrollable_frame.bind(
            "<Configure>",
            lambda e: canvas.configure(scrollregion=canvas.bbox("all"))
        )
        
        canvas.create_window((0, 0), window=scrollable_frame, anchor="nw")
        canvas.configure(yscrollcommand=scrollbar.set)
        
        # 游戏信息输入区域
        info_frame = ttk.LabelFrame(scrollable_frame, text="游戏基本信息", padding=10)
        info_frame.pack(fill=tk.X, padx=10, pady=5)
        
        # 游戏名称
        ttk.Label(info_frame, text="游戏名称:").grid(row=0, column=0, sticky=tk.W, pady=2)
        self.name_entry = ttk.Entry(info_frame, width=50)
        self.name_entry.grid(row=0, column=1, sticky=tk.W+tk.E, pady=2, padx=(10, 0))
        
        # 自定义slug (可选)
        ttk.Label(info_frame, text="自定义Slug (可选):").grid(row=1, column=0, sticky=tk.W, pady=2)
        self.slug_entry = ttk.Entry(info_frame, width=50)
        self.slug_entry.grid(row=1, column=1, sticky=tk.W+tk.E, pady=2, padx=(10, 0))
        
        # iframe地址
        ttk.Label(info_frame, text="iframe地址:").grid(row=2, column=0, sticky=tk.W, pady=2)
        self.iframe_entry = ttk.Entry(info_frame, width=50)
        self.iframe_entry.grid(row=2, column=1, sticky=tk.W+tk.E, pady=2, padx=(10, 0))
        
        # 截图地址
        ttk.Label(info_frame, text="截图地址:").grid(row=3, column=0, sticky=tk.W, pady=2)
        self.screenshot_entry = ttk.Entry(info_frame, width=50)
        self.screenshot_entry.grid(row=3, column=1, sticky=tk.W+tk.E, pady=2, padx=(10, 0))
        
        # 游戏分类
        ttk.Label(info_frame, text="游戏分类:").grid(row=4, column=0, sticky=tk.W, pady=2)
        categories_frame = ttk.Frame(info_frame)
        categories_frame.grid(row=4, column=1, sticky=tk.W+tk.E, pady=2, padx=(10, 0))
        
        # 动态从配置文件读取分类选项
        self.category_vars = {}
        categories = self.load_categories_from_config()
        for i, cat in enumerate(categories):
            var = tk.BooleanVar()
            self.category_vars[cat] = var
            cb = ttk.Checkbutton(categories_frame, text=cat, variable=var)
            cb.grid(row=i//3, column=i%3, sticky=tk.W, padx=5)
        
        # 是否推荐
        ttk.Label(info_frame, text="设为推荐游戏:").grid(row=5, column=0, sticky=tk.W, pady=2)
        self.recommend_var = tk.BooleanVar()
        ttk.Checkbutton(info_frame, variable=self.recommend_var).grid(row=5, column=1, sticky=tk.W, padx=(10, 0))
        
        # 配置列权重
        info_frame.columnconfigure(1, weight=1)
        
        # 自定义特征输入
        features_frame = ttk.LabelFrame(scrollable_frame, text="自定义特征内容", padding=10)
        features_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=5)
        
        ttk.Label(features_frame, text="请输入游戏的特征描述（用于AI生成详细内容）:").pack(anchor=tk.W)
        self.features_text = scrolledtext.ScrolledText(features_frame, height=8, wrap=tk.WORD)
        self.features_text.pack(fill=tk.BOTH, expand=True, pady=(5, 0))
        
        # FAQs输入
        faqs_frame = ttk.LabelFrame(scrollable_frame, text="FAQs原始内容", padding=10)
        faqs_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=5)
        
        ttk.Label(faqs_frame, text="请输入FAQs相关信息（用于AI生成问答）:").pack(anchor=tk.W)
        self.faqs_text = scrolledtext.ScrolledText(faqs_frame, height=6, wrap=tk.WORD)
        self.faqs_text.pack(fill=tk.BOTH, expand=True, pady=(5, 0))
        
        # 测试模式选项
        test_frame = ttk.LabelFrame(scrollable_frame, text="运行模式", padding=10)
        test_frame.pack(fill=tk.X, padx=10, pady=5)
        
        test_checkbox = ttk.Checkbutton(test_frame, text="🧪 测试模式 (不会实际创建文件，仅显示预期操作)", 
                                      variable=self.test_mode, 
                                      command=self.toggle_test_mode)
        test_checkbox.pack(anchor=tk.W)
        
        # 操作按钮
        button_frame = ttk.Frame(scrollable_frame)
        button_frame.pack(fill=tk.X, padx=10, pady=10)
        
        ttk.Button(button_frame, text="🎮 添加游戏", 
                  command=self.add_game_clicked, 
                  style="Accent.TButton").pack(side=tk.LEFT, padx=(0, 5))
        
        ttk.Button(button_frame, text="🔄 清空表单", 
                  command=self.clear_form).pack(side=tk.LEFT, padx=5)
        
        ttk.Button(button_frame, text="📁 导入配置", 
                  command=self.import_config).pack(side=tk.LEFT, padx=5)
        
        ttk.Button(button_frame, text="💾 导出配置", 
                  command=self.export_config).pack(side=tk.LEFT, padx=5)
        
        # 状态显示
        self.status_var = tk.StringVar(value="就绪")
        status_label = ttk.Label(scrollable_frame, textvariable=self.status_var, 
                               font=("Arial", 10), foreground="blue")
        status_label.pack(pady=5)
        
        # 配置滚动
        canvas.pack(side="left", fill="both", expand=True)
        scrollbar.pack(side="right", fill="y")
        
        # 绑定鼠标滚轮
        def on_mousewheel(event):
            canvas.yview_scroll(int(-1*(event.delta/120)), "units")
        canvas.bind_all("<MouseWheel>", on_mousewheel)
        
    def setup_log_tab(self, parent):
        """设置日志选项卡"""
        log_frame = ttk.Frame(parent)
        log_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        ttk.Label(log_frame, text="运行日志:", font=("Arial", 12, "bold")).pack(anchor=tk.W)
        
        self.log_text = scrolledtext.ScrolledText(log_frame, height=25, wrap=tk.WORD)
        self.log_text.pack(fill=tk.BOTH, expand=True, pady=(5, 0))
        
        # 日志按钮
        log_button_frame = ttk.Frame(log_frame)
        log_button_frame.pack(fill=tk.X, pady=(5, 0))
        
        ttk.Button(log_button_frame, text="🗑️ 清空日志", 
                  command=self.clear_log).pack(side=tk.LEFT)
        
        ttk.Button(log_button_frame, text="💾 保存日志", 
                  command=self.save_log).pack(side=tk.LEFT, padx=(5, 0))
        
        # 设置日志处理器
        self.setup_log_handler()
        
    def setup_log_handler(self):
        """设置日志处理器"""
        class GUILogHandler(logging.Handler):
            def __init__(self, text_widget):
                super().__init__()
                self.text_widget = text_widget
                
            def emit(self, record):
                msg = self.format(record)
                self.text_widget.insert(tk.END, msg + "\n")
                self.text_widget.see(tk.END)
                self.text_widget.update()
        
        gui_handler = GUILogHandler(self.log_text)
        gui_handler.setFormatter(logging.Formatter(
            '%(asctime)s - %(levelname)s - %(message)s'
        ))
        logger.addHandler(gui_handler)
    
    def load_categories_from_config(self):
        """从配置文件动态加载游戏分类"""
        try:
            import json
            with open('resources/game-box/en.json', 'r', encoding='utf-8') as f:
                config = json.load(f)
                categories = [cat['name'] for cat in config.get('categories', [])]
                if categories:
                    logger.info(f"从配置文件加载 {len(categories)} 个分类: {categories}")
                    return categories
                else:
                    logger.warning("配置文件中未找到分类，使用默认分类")
                    return ["Featured Games", "Dash Games", "New Games"]
        except Exception as e:
            logger.error(f"读取分类配置失败: {e}，使用默认分类")
            return ["Featured Games", "Dash Games", "New Games", "Racing Games", "Action Games"]
    
    def toggle_test_mode(self):
        """切换测试模式"""
        # 重新创建GameManager实例以应用测试模式设置
        self.game_manager = GameManager(self.api_key, self.test_mode.get())
        
        if self.test_mode.get():
            messagebox.showinfo("测试模式", "✅ 测试模式已启用\n\n在此模式下：\n• 不会实际创建/修改文件\n• 所有操作将在日志中显示\n• 可以安全预览所有变更")
        else:
            messagebox.showinfo("正常模式", "⚠️ 测试模式已关闭\n\n在此模式下：\n• 将会实际创建/修改文件\n• 请确保操作无误")
        
    def get_selected_categories(self):
        """获取选中的分类"""
        selected = []
        for cat, var in self.category_vars.items():
            if var.get():
                selected.append(cat)
        return selected
        
    def validate_form(self):
        """验证表单"""
        if not self.name_entry.get().strip():
            messagebox.showerror("错误", "请输入游戏名称")
            return False
            
        if not self.iframe_entry.get().strip():
            messagebox.showerror("错误", "请输入iframe地址")
            return False
            
        if not self.screenshot_entry.get().strip():
            messagebox.showerror("错误", "请输入截图地址")
            return False
            
        if not self.get_selected_categories():
            messagebox.showerror("错误", "请至少选择一个游戏分类")
            return False
            
        if not self.features_text.get("1.0", tk.END).strip():
            messagebox.showerror("错误", "请输入自定义特征内容")
            return False
            
        return True
        
    def add_game_clicked(self):
        """添加游戏按钮点击事件"""
        if not self.validate_form():
            return
            
        # 收集数据
        game_data = {
            'name': self.name_entry.get().strip(),
            'custom_slug': self.slug_entry.get().strip(),
            'iframe_url': self.iframe_entry.get().strip(),
            'screenshot_url': self.screenshot_entry.get().strip(),
            'categories': self.get_selected_categories(),
            'is_recommended': self.recommend_var.get(),
            'custom_features': self.features_text.get("1.0", tk.END).strip(),
            'faqs_content': self.faqs_text.get("1.0", tk.END).strip()
        }
        
        # 在新线程中执行
        def run_add_game():
            self.status_var.set("正在添加游戏...")
            self.root.update()
            
            try:
                success = self.game_manager.add_game(game_data)
                if success:
                    self.status_var.set("游戏添加成功！")
                    messagebox.showinfo("成功", f"游戏 '{game_data['name']}' 添加成功！")
                    self.clear_form()
                else:
                    self.status_var.set("游戏添加失败")
                    messagebox.showerror("失败", "游戏添加失败，请查看日志了解详情")
            except Exception as e:
                self.status_var.set("添加过程中出现错误")
                messagebox.showerror("错误", f"添加过程中出现错误: {str(e)}")
                logger.error(f"GUI添加游戏错误: {e}")
        
        threading.Thread(target=run_add_game, daemon=True).start()
        
    def clear_form(self):
        """清空表单"""
        self.name_entry.delete(0, tk.END)
        self.slug_entry.delete(0, tk.END)
        self.iframe_entry.delete(0, tk.END) 
        self.screenshot_entry.delete(0, tk.END)
        self.features_text.delete("1.0", tk.END)
        self.faqs_text.delete("1.0", tk.END)
        
        for var in self.category_vars.values():
            var.set(False)
        self.recommend_var.set(False)
        
        self.status_var.set("表单已清空")
        
    def import_config(self):
        """导入配置"""
        file_path = filedialog.askopenfilename(
            title="选择配置文件",
            filetypes=[("JSON files", "*.json"), ("All files", "*.*")]
        )
        
        if file_path:
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    config = json.load(f)
                
                # 填充表单
                self.name_entry.delete(0, tk.END)
                self.name_entry.insert(0, config.get('name', ''))
                
                self.slug_entry.delete(0, tk.END)
                self.slug_entry.insert(0, config.get('custom_slug', ''))
                
                self.iframe_entry.delete(0, tk.END)
                self.iframe_entry.insert(0, config.get('iframe_url', ''))
                
                self.screenshot_entry.delete(0, tk.END)
                self.screenshot_entry.insert(0, config.get('screenshot_url', ''))
                
                self.features_text.delete("1.0", tk.END)
                self.features_text.insert("1.0", config.get('custom_features', ''))
                
                self.faqs_text.delete("1.0", tk.END)
                self.faqs_text.insert("1.0", config.get('faqs_content', ''))
                
                # 设置分类
                for cat, var in self.category_vars.items():
                    var.set(cat in config.get('categories', []))
                
                self.recommend_var.set(config.get('is_recommended', False))
                
                self.status_var.set("配置导入成功")
                messagebox.showinfo("成功", "配置导入成功")
                
            except Exception as e:
                messagebox.showerror("错误", f"导入配置失败: {str(e)}")
        
    def export_config(self):
        """导出配置"""
        if not self.name_entry.get().strip():
            messagebox.showerror("错误", "请先填写游戏信息")
            return
            
        file_path = filedialog.asksaveasfilename(
            title="保存配置文件",
            defaultextension=".json",
            filetypes=[("JSON files", "*.json"), ("All files", "*.*")]
        )
        
        if file_path:
            try:
                config = {
                    'name': self.name_entry.get().strip(),
                    'custom_slug': self.slug_entry.get().strip(),
                    'iframe_url': self.iframe_entry.get().strip(),
                    'screenshot_url': self.screenshot_entry.get().strip(),
                    'categories': self.get_selected_categories(),
                    'is_recommended': self.recommend_var.get(),
                    'custom_features': self.features_text.get("1.0", tk.END).strip(),
                    'faqs_content': self.faqs_text.get("1.0", tk.END).strip()
                }
                
                with open(file_path, 'w', encoding='utf-8') as f:
                    json.dump(config, f, indent=2, ensure_ascii=False)
                
                self.status_var.set("配置导出成功")
                messagebox.showinfo("成功", "配置导出成功")
                
            except Exception as e:
                messagebox.showerror("错误", f"导出配置失败: {str(e)}")
    
    def clear_log(self):
        """清空日志"""
        self.log_text.delete("1.0", tk.END)
        
    def save_log(self):
        """保存日志"""
        file_path = filedialog.asksaveasfilename(
            title="保存日志文件",
            defaultextension=".log",
            filetypes=[("Log files", "*.log"), ("Text files", "*.txt"), ("All files", "*.*")]
        )
        
        if file_path:
            try:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(self.log_text.get("1.0", tk.END))
                messagebox.showinfo("成功", "日志保存成功")
            except Exception as e:
                messagebox.showerror("错误", f"保存日志失败: {str(e)}")
        
    def run(self):
        """运行界面"""
        # 设置样式
        style = ttk.Style()
        style.theme_use('clam')
        
        # 显示欢迎信息
        logger.info("=== Egg Dash 游戏管理器启动 ===")
        logger.info("版本: 1.0.0")
        logger.info("API: DeepSeek")
        logger.info("准备就绪，请输入游戏信息")
        
        self.root.mainloop()


def main():
    """主函数"""
    try:
        app = GameManagerGUI()
        app.run()
    except Exception as e:
        logger.error(f"程序启动失败: {e}")
        messagebox.showerror("错误", f"程序启动失败: {str(e)}")


if __name__ == "__main__":
    main()
