'use client';
import { siteConfig } from '@/lib/config/site';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { useSidebar } from '@/lib/context/SidebarContext';

export default function Footer() {
  const t = useTranslations();
  const { isExpanded, isGameBox } = useSidebar();

  return (
    <footer className="bg-footer border-t border-border ml-0">
      <div className="w-full max-w-[1480px] mx-auto py-12 px-4">
        {/* 底部链接区域 */}
        <div className="flex flex-col justify-center items-center gap-4">
          {/* 移动端：两排布局 */}
          <div className="md:hidden">
            {/* 第一行：关于我们、联系我们、DMCA */}
            <div className="flex flex-wrap justify-center items-center gap-6 mb-4">
              <Link href="/about-us" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
                {t('Common.aboutUs')}
              </Link>
              <Link href="/contact-us" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
                {t('Common.contactUs')}
              </Link>
              <Link href="/dmca" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
                {t('Common.dmca')}
              </Link>
            </div>
            
            {/* 第二行：隐私政策、服务条款 */}
            <div className="flex flex-wrap justify-center items-center gap-6">
              <Link href="/privacy-policy" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
                {t('Common.privacyPolicy')}
              </Link>
              <Link href="/terms-of-services" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
                {t('Common.termsOfServices')}
              </Link>
            </div>
          </div>
          
          {/* Web端：单排显示所有链接 */}
          <div className="hidden md:flex flex-wrap justify-center items-center gap-6">
            <Link href="/about-us" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
              {t('Common.aboutUs')}
            </Link>
            <Link href="/contact-us" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
              {t('Common.contactUs')}
            </Link>
            <Link href="/dmca" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
              {t('Common.dmca')}
            </Link>
            <Link href="/privacy-policy" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
              {t('Common.privacyPolicy')}
            </Link>
            <Link href="/terms-of-services" className="text-footer-foreground/80 hover:text-footer-foreground transition-colors">
              {t('Common.termsOfServices')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
