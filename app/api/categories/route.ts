import { NextResponse } from 'next/server'
import { getHomeSettings } from '@/lib/utils/game-box-settings'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const locale = searchParams.get('locale') || 'en';

    const settings = await getHomeSettings(locale);
    return NextResponse.json({ categories: settings.categories });
  } catch (error) {
    console.error('Failed to get categories:', error);
    return NextResponse.json({ categories: [] });
  }
}