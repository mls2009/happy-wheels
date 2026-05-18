import { NextResponse } from 'next/server'
import { getHomeSettings } from '@/lib/utils/game-box-settings'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const q = (searchParams.get('q') || '').toLowerCase().trim()
    const locale = searchParams.get('locale') || 'en'

    if (!q) {
      return NextResponse.json({ items: [] })
    }

    const settings = await getHomeSettings(locale)

    // 聚合所有游戏（从分类去重）
    const map = new Map<string, { title: string; url: string; cover?: string }>()
    for (const cat of settings.categories || []) {
      for (const it of cat.games || []) {
        if (!map.has(it.url)) {
          map.set(it.url, { title: it.title || it.url.split('/').pop() || it.url, url: it.url, cover: it.cover })
        }
      }
    }

    const items = Array.from(map.values())
      .filter((it) => it.title.toLowerCase().includes(q) || it.url.toLowerCase().includes(q))
      .slice(0, 10)

    return NextResponse.json({ items })
  } catch (e) {
    return NextResponse.json({ items: [], error: 'search_failed' }, { status: 500 })
  }
} 