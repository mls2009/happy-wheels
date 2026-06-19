import BundleAnalyzer from '@next/bundle-analyzer';
import createMDX from '@next/mdx';
import { NextConfig } from 'next';
import createNextIntlPlugin from "next-intl/plugin";
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from "remark-gfm";
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import gameMessages from './lib/config/game-page-messages.json';

// 动态生成重定向规则
function generateGameRedirects() {
    const redirects: Array<{ source: string; destination: string; permanent: boolean }> = [];
    const locales = Object.keys(gameMessages);
    
    // 遍历每个游戏目录
    const fs = require('fs');
    const path = require('path');
    const gamesDir = path.join(process.cwd(), 'app/[locale]/(public)/games');
    
    if (fs.existsSync(gamesDir)) {
        const games = fs.readdirSync(gamesDir, { withFileTypes: true })
            .filter((dirent: any) => dirent.isDirectory())
            .map((dirent: any) => dirent.name);
        
        games.forEach((gameName: string) => {
            // 检查每个语言是否支持该游戏
            locales.forEach((locale: string) => {
                const localeGames = gameMessages[locale as keyof typeof gameMessages] || [];
                const hasGame = localeGames.includes(`/games/${gameName}.json`);
                
                if (!hasGame) {
                    // 如果不支持，重定向到英语版本
                    redirects.push({
                        source: `/${locale}/games/${gameName}`,
                        destination: `/en/games/${gameName}`,
                        permanent: false,
                    });
                }
            });
        });
    }
    
    return redirects;
}

const withBundleAnalyzer = BundleAnalyzer({
    // enabled: process.env.ANALYZE === 'true',
    enabled: false,
})

const withNextIntl = createNextIntlPlugin("./i18n.ts")
// 添加支持直接使用本地.mdx文件组件
const withMDX = createMDX({
    extension: /\.(md|mdx)$/,
    options: {
        remarkPlugins: [
            remarkGfm,
            remarkFrontmatter,
            remarkMdxFrontmatter
        ],
        rehypePlugins: [],
    },
})

const nextConfig: NextConfig = {
    staticPageGenerationTimeout: 1000,
    onDemandEntries: {
        // 在开发模式下保持页面在内存中的时间更长
        maxInactiveAge: 25 * 1000,
        // 同时保持在内存中的页面数
        pagesBufferLength: 5,
    },
    experimental: {
        cssChunking: "strict"
    },
    images: {
        remotePatterns: [
          {
            protocol: 'https',
            hostname: 'public-image.fafafa.ai',
          },
        ],
    },
    // output: 'standalone',
    pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
    transpilePackages: ["next-mdx-remote"],
    trailingSlash: false,
    env: {
        UE_WEB_URL: process.env.UE_WEB_URL,
    },
    async rewrites() {
        return [
            { source: '/', destination: '/en' },
            { source: '/games', destination: '/en/games' },
            { source: '/games/:path*', destination: '/en/games/:path*' },
            { source: '/c', destination: '/en/c' },
            { source: '/c/:path*', destination: '/en/c/:path*' },
            { source: '/search', destination: '/en/search' },
            { source: '/blogs', destination: '/en/blogs' },
            { source: '/blogs/:path*', destination: '/en/blogs/:path*' },
            { source: '/t', destination: '/en/t' },
            { source: '/t/:path*', destination: '/en/t/:path*' },
            { source: '/about-us', destination: '/en/about-us' },
            { source: '/contact-us', destination: '/en/contact-us' },
            { source: '/dmca', destination: '/en/dmca' },
            { source: '/privacy-policy', destination: '/en/privacy-policy' },
            { source: '/terms-of-services', destination: '/en/terms-of-services' },
        ];
    },

    // 动态生成重定向规则
    async redirects() {
        return generateGameRedirects();
    },
}

export default withBundleAnalyzer(withMDX(withNextIntl(nextConfig)))
