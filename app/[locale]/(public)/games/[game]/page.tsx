import { defaultLocale } from '@/lib/i18n/locales';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { generateGameMetadata } from '@/lib/utils/game-metadata';
import { getGameSupportedLocales } from '@/lib/utils/content-completeness';
import { SiteConfig } from '@/lib/types';
import { getGameFeaturesContent } from '@/lib/config/features-content';
import dynamic from 'next/dynamic';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { checkGameLanguageSupport } from '@/lib/utils/game-page-generator';

// 尝试导入预生成的游戏数据
let preGeneratedGamesData: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  preGeneratedGamesData = require('@/lib/config/generated-games-data.json');
} catch {
  console.warn('游戏详情页: 预生成的游戏数据不存在，将尝试运行时读取');
}

// 同步组件
import FAQs from '@/app/[locale]/(public)/views/FAQs';
import Features from '@/app/[locale]/(public)/views/Features';
import IframeSection from '@/app/[locale]/(public)/views/IframeSection';
import SectionWrapper from '@/app/[locale]/(public)/views/SectionWrapper';
import CustomizeFeatures from '@/app/[locale]/(public)/views/CustomizeFeatures';
import IframeActions from '@/app/[locale]/(public)/views/IframeActions';
import Breadcrumb from '@/lib/components/Breadcrumb';
import IframeTopSlot from '@/lib/components/slot/iframe-top-slot';
import IframeBottomSlot from '@/lib/components/slot/iframe-bottom-slot';
import { AppLayout } from '@/lib/components/layout/AppLayout';
import { getHomeSettings } from '@/lib/utils/game-box-settings';
import { siteConfig as mainConfig } from '@/lib/config/site';

// 动态组件
const Comments = dynamic(() => import('@/app/[locale]/(public)/views/Comments'), { loading: () => <div className="h-32 animate-pulse bg-gray-200 rounded"></div> });
const Recommendation = dynamic(() => import('@/app/[locale]/(public)/views/Recommendation'), { loading: () => <div className="h-48 animate-pulse bg-gray-200 rounded"></div> });
const RelatedVideo = dynamic(() => import('@/app/[locale]/(public)/views/RelatedVideo'), { loading: () => <div className="h-32 animate-pulse bg-gray-200 rounded"></div> });
const DownloadGame = dynamic(() => import('@/app/[locale]/(public)/views/DownloadGame'));
const GameRecommendationCard = dynamic(() => import('@/app/[locale]/(public)/views/GameRecommendationCard'), { loading: () => <div className="w-full h-96 animate-pulse bg-gray-200 rounded"></div> });

// 工具：获取项目根下指定文件是否存在
function fileExists(p: string) {
	try { return fs.existsSync(p); } catch { return false; }
}

// 工具：列出所有游戏 slug（优先使用预生成数据）
function listAllGameSlugs(): string[] {
	if (preGeneratedGamesData && preGeneratedGamesData.games) {
		console.log('游戏详情页: 使用预生成数据获取游戏列表');
		return preGeneratedGamesData.games.map((game: any) => game.slug);
	}
	
	console.log('游戏详情页: 预生成数据不可用，尝试运行时读取');
	try {
		const gamesDir = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games');
		if (!fileExists(gamesDir)) return [];
		return fs.readdirSync(gamesDir, { withFileTypes: true })
			.filter(d => d.isDirectory())
			.map(d => d.name)
			.filter(name => name !== '[game]');
	} catch (error) {
		console.warn('游戏详情页: 无法读取游戏目录:', error);
		return [];
	}
}

// 工具：按 locale 优先读取某游戏的 config.json（优先使用预生成数据）
function loadGameSiteConfig(locale: string, game: string): SiteConfig {
	if (preGeneratedGamesData && preGeneratedGamesData.games) {
		const gameData = preGeneratedGamesData.games.find((g: any) => g.slug === game);
		if (gameData) {
			console.log('游戏详情页: 使用预生成数据获取游戏配置:', game);
			return gameData.config as SiteConfig;
		}
	}
	
	console.log('游戏详情页: 预生成数据中未找到游戏配置，尝试运行时读取:', game);
	try {
		const base = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games', game, 'config', 'config.json');
		if (fileExists(base)) {
			const raw = fs.readFileSync(base, 'utf-8');
			return JSON.parse(raw) as SiteConfig;
		}
		throw new Error(`config.json not found for game ${game}`);
	} catch (error) {
		console.error('游戏详情页: 无法加载游戏配置:', game, error);
		throw new Error(`Failed to load config for game ${game}`);
	}
}

// 生成静态参数：为每个游戏 + 其支持语言生成 params
export async function generateStaticParams() {
	const slugs = listAllGameSlugs();
	const params: Array<{ locale: string; game: string }> = [];
	for (const game of slugs) {
		const supported = getGameSupportedLocales(game);
		supported.forEach(locale => params.push({ locale, game }));
	}
	return params;
}

// 生成 Metadata（基于该游戏在当前语言的 config）
export async function generateMetadata({ params }: { params: Promise<{ locale: string; game: string }> }): Promise<Metadata> {
	const { locale = defaultLocale, game } = await params;
	setRequestLocale(locale);
	const siteCfg = loadGameSiteConfig(locale, game);
	return generateGameMetadata({
		locale,
		siteConfig: siteCfg,
		gameConfig: {
			name: siteCfg.name,
			categories: siteCfg.categories,
			createdTime: siteCfg.createdTime || undefined,
			updatedTime: siteCfg.updatedTime || undefined,
		}
	});
}

// 页面
export default async function Page({ params }: { params: Promise<{ locale: string; game: string }> }) {
	const { locale = defaultLocale, game } = await params;

	// 语言支持检查：不支持则重定向到 /en/games/<game>
	const redirectResult = checkGameLanguageSupport(locale, game);
	if (redirectResult) redirect(redirectResult);

	setRequestLocale(locale);
	const siteCfg = loadGameSiteConfig(locale, game);
	const pageName = siteCfg.pageName;

	let featuresContent: string | null = null;
	if (siteCfg.customizeFeatures) {
		// 优先使用预加载的features内容
		featuresContent = getGameFeaturesContent(game, locale);
		if (featuresContent) {
			console.log('游戏详情页: 成功使用预加载的自定义特性内容:', `${game}/${locale}`);
		} else {
			console.log('游戏详情页: 预加载的自定义特性内容不存在:', `${game}/${locale}`);
			// 回退到文件系统读取（开发环境）
			try {
				const mdxPath = path.join(process.cwd(), 'app', '[locale]', '(public)', 'games', game, 'config', 'features', `${locale}.mdx`);
				if (fileExists(mdxPath)) {
					const Content = fs.readFileSync(mdxPath, 'utf-8');
					const { content } = matter(Content);
					featuresContent = content;
					console.log('游戏详情页: 文件系统读取自定义特性文件成功:', mdxPath);
				} else {
					console.log('游戏详情页: 自定义特性文件不存在:', mdxPath);
				}
			} catch (error) {
				console.warn('游戏详情页: 读取自定义特性文件失败，将使用默认特性:', error);
				featuresContent = null;
			}
		}
	}

	const ContentBlock = () => (
		<div className="bg-background pt-5 pb-5">
			<div className="container mx-auto">
				<div className="flex flex-col lg:flex-row">
					<div className="flex-1 min-w-0">
						{siteCfg.categories && siteCfg.categories.length > 0 && pageName && (
							<Breadcrumb
								categoryName={siteCfg.categories.find(cat => cat !== 'Featured Games') || siteCfg.categories[0]}
								gameTitle={siteCfg.name || pageName}
							/>
						)}
						<IframeTopSlot/>
						<IframeSection pageName={pageName} />
						<div className="flex justify-center mt-4 mb-4">
							<IframeActions pageName={pageName} />
						</div>
						<IframeBottomSlot/>
						<div className="">
							<SectionWrapper className="max-full">
								{siteCfg.customizeFeatures && featuresContent ? <CustomizeFeatures content={featuresContent} /> : <Features pageName={pageName} />}
								<FAQs locale={locale} pageName={pageName} />
								<RelatedVideo pageName={pageName} siteConfig={siteCfg} />
								<Comments pageName={pageName} siteConfig={siteCfg} />
							</SectionWrapper>
						</div>
						<Recommendation locale={locale} />
						<DownloadGame pageName={pageName} siteConfig={siteCfg} />
					</div>
					<GameRecommendationCard locale={locale} />
				</div>
			</div>
		</div>
	);

	if (mainConfig.templateType === 'game-box') {
		const settings = await getHomeSettings(locale);
		return (
			<AppLayout categories={settings.categories}>
				<ContentBlock/>
			</AppLayout>
		);
	}

	return <ContentBlock/>;
} 
