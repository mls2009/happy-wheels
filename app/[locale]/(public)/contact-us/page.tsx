import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { defaultLocale, locales, alternatesLanguage } from '@/lib/i18n/locales';
import { getCompleteLocales } from '@/lib/utils/content-completeness';
import { AppLayout } from '@/lib/components/layout/AppLayout';
import { getHomeSettings } from '@/lib/utils/game-box-settings';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateStaticParams() {
  const completeLocales = await getCompleteLocales();
  return completeLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  return {
    title: `Contact Us | ${t('title')}`,
    description: 'Get in touch with the Happy Wheels support team. We welcome your feedback, bug reports, and level editor suggestions.',
    alternates: {
      languages: alternatesLanguage('/contact-us'),
    }
  };
}

export default async function ContactUsPage({ params }: Props) {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const settings = await getHomeSettings(locale);

  return (
    <AppLayout categories={settings.categories}>
      <div className="bg-background min-h-screen pt-5 pb-5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-foreground mb-8 text-center">Contact Us</h1>
            
            <div className="space-y-8">
              <div className="bg-card p-8 rounded-lg">
                <h2 className="text-2xl font-semibold text-foreground mb-6">Get In Touch With the Happy Wheels Team</h2>
                
                <p className="text-foreground/80 text-lg leading-relaxed mb-6">
                  We love hearing from the Happy Wheels community! Whether you have questions about playing the game, suggestions for improving the website, bug reports about the physics simulator, or feedback regarding the level editor, we are here to assist you.
                </p>
                
                <div className="bg-primary/10 p-6 rounded-lg mb-6">
                  <h3 className="text-xl font-semibold text-foreground mb-4">📧 Email Support</h3>
                  <p className="text-foreground/80 mb-3">
                    Send us an email and our team will get back to you as soon as possible:
                  </p>
                  <a href="mailto:support@happywheels2.org" className="text-primary hover:text-primary/80 underline text-lg font-medium">
                    support@happywheels2.org
                  </a>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-card p-6 rounded-lg">
                  <h3 className="text-xl font-semibold text-foreground mb-4">🎮 Game Support</h3>
                  <ul className="text-foreground/80 space-y-2">
                    <li>• Gameplay questions and character physics tips</li>
                    <li>• Bug reports (physics issues, level loads, controls)</li>
                    <li>• Browser compatibility and performance troubleshooting</li>
                    <li>• Save progress and custom level rendering issues</li>
                  </ul>
                </div>
                
                <div className="bg-card p-6 rounded-lg">
                  <h3 className="text-xl font-semibold text-foreground mb-4">💡 Feedback & Suggestions</h3>
                  <ul className="text-foreground/80 space-y-2">
                    <li>• Game-related ideas and general feedback</li>
                    <li>• UI/UX design and navigation improvements</li>
                    <li>• Custom level feature suggestions</li>
                    <li>• Business cooperation and partnership proposals</li>
                  </ul>
                </div>
              </div>

              <div className="bg-card p-8 rounded-lg">
                <h3 className="text-2xl font-semibold text-foreground mb-4">📝 What to Include in Your Message</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-3">For Technical Issues:</h4>
                    <ul className="text-foreground/80 space-y-1 text-sm">
                      <li>• Your device type (desktop/mobile)</li>
                      <li>• Browser name and version (Chrome, Firefox, Safari, etc.)</li>
                      <li>• Operating system (Windows, macOS, iOS, Android)</li>
                      <li>• Clear description of the problem or error</li>
                      <li>• Steps to reproduce the issue</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-3">For General Inquiries:</h4>
                    <ul className="text-foreground/80 space-y-1 text-sm">
                      <li>• Clear and descriptive subject line</li>
                      <li>• Detailed outline of your proposal or query</li>
                      <li>• Link to custom levels (if applicable)</li>
                      <li>• Any relevant screenshots or error logs</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-lg text-center">
                <h3 className="text-xl font-semibold text-foreground mb-3">⏱️ Response Time</h3>
                <p className="text-foreground/80">
                  We typically respond to all support and business inquiries within <strong>24-48 hours</strong> during business days. 
                  Thank you for your valuable feedback and for being a loyal member of the Happy Wheels community!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}