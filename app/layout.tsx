import { siteConfig } from '@/lib/config/site';
import './globals.css';
import { ThemeProvider } from '@/lib/components/theme-provider';
import { SidebarProvider } from '@/lib/context/SidebarContext';

import type { ReactNode } from 'react';

// is required, even if it's just passing children through.
export default function RootLayout({ children }: { children: ReactNode }) {
    // 从配置中获取用户的自定义内容
  const customHeadContent = siteConfig.customHeadContent || '';
  return (
    <html lang="en" suppressHydrationWarning>
      <head dangerouslySetInnerHTML={{ __html: customHeadContent }} suppressHydrationWarning>
      </head>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SidebarProvider>
            {children}
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
