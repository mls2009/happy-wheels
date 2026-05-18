import { MetadataRoute } from 'next'
import fs from 'fs'
import path from 'path'
import { locales, defaultLocale } from '@/lib/i18n/locales'
import siteConfig from '@/lib/config/site.json'

interface GameConfig {
  name: string
  pagePath: string
  pageName: string
  categories: string[]
  createdTime: string
  updatedTime: string
}

async function getGameConfigs(): Promise<GameConfig[]> {
  const games: GameConfig[] = []
  const gamesDir = path.join(process.cwd(), 'app/[locale]/(public)/games')
  
  try {
    const entries = fs.readdirSync(gamesDir, { withFileTypes: true })
    
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name !== 'assets') {
        const configPath = path.join(gamesDir, entry.name, 'config', 'config.json')
        
        try {
          if (fs.existsSync(configPath)) {
            const configContent = fs.readFileSync(configPath, 'utf-8')
            const config: GameConfig = JSON.parse(configContent)
            games.push(config)
          }
        } catch (error) {
          console.warn(`Failed to read config for game: ${entry.name}`)
        }
      }
    }
  } catch (error) {
    console.warn('Failed to read games directory')
  }
  
  return games
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.domain
  const currentTime = new Date().toISOString()
  const games = await getGameConfigs()
  
  const urls: MetadataRoute.Sitemap = []
  
  // 添加首页URLs（所有语言版本）
  for (const locale of locales) {
    const url = locale === defaultLocale 
      ? `${baseUrl}/`
      : `${baseUrl}/${locale}/`
    
    urls.push({
      url,
      lastModified: currentTime,
      changeFrequency: 'daily',
      priority: locale === defaultLocale ? 1.0 : 0.9,
    })
  }
  
  // 添加游戏列表页面URLs（所有语言版本）
  for (const locale of locales) {
    const url = locale === defaultLocale 
      ? `${baseUrl}/games`
      : `${baseUrl}/${locale}/games`
    
    urls.push({
      url,
      lastModified: currentTime,
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }
  
  // 添加每个游戏页面URLs（所有语言版本）
  for (const game of games) {
    for (const locale of locales) {
      const gamePath = game.pagePath.startsWith('/') ? game.pagePath : `/${game.pagePath}`
      const url = locale === defaultLocale 
        ? `${baseUrl}${gamePath}`
        : `${baseUrl}/${locale}${gamePath}`
      
      urls.push({
        url,
        lastModified: game.updatedTime || currentTime,
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    }
  }
  
  // 添加静态页面URLs（所有语言版本）
  const staticPages = [
    '/privacy-policy',
    '/terms-of-service',
    '/contact',
    '/about'
  ]
  
  for (const page of staticPages) {
    for (const locale of locales) {
      const url = locale === defaultLocale 
        ? `${baseUrl}${page}`
        : `${baseUrl}/${locale}${page}`
      
      urls.push({
        url,
        lastModified: currentTime,
        changeFrequency: 'monthly',
        priority: 0.5,
      })
    }
  }
  
  return urls
}