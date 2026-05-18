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
    title: `DMCA Notice | ${t('title')}`,
    description: 'Digital Millennium Copyright Act notice and copyright infringement claims procedure for Happy Wheels.',
    alternates: {
      languages: alternatesLanguage('/dmca'),
    }
  };
}

export default async function DMCAPage({ params }: Props) {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const settings = await getHomeSettings(locale);

  return (
    <AppLayout categories={settings.categories}>
      <div className="bg-background min-h-screen pt-5 pb-5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-foreground mb-8 text-center">DMCA Copyright Notice</h1>
            
            <div className="prose prose-lg max-w-none">
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Digital Millennium Copyright Act</h2>
                <p className="text-foreground/80 mb-4">
                  Happy Wheels respects the intellectual property rights of others and expects our users to do the same. 
                  We comply with the Digital Millennium Copyright Act (DMCA) and will respond to valid copyright infringement notices regarding content available on our platform.
                </p>
                <p className="text-foreground/80">
                  If you believe that any material or custom levels on our website infringe upon your copyright, please follow the procedures outlined below to submit a formal DMCA notice.
                </p>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Filing a DMCA Notice</h2>
                <p className="text-foreground/80 mb-4">
                  To file a valid DMCA notice with us, you must provide the following information in writing:
                </p>
                
                <div className="bg-card p-6 rounded-lg mb-6">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Required Information</h3>
                  <ul className="list-disc pl-6 text-foreground/80 space-y-2">
                    <li>Your full name, address, phone number, and email address</li>
                    <li>A detailed description of the copyrighted work that you claim has been infringed</li>
                    <li>A description of where the allegedly infringing material is located on our website (please provide specific URLs or level IDs if applicable)</li>
                    <li>A statement that you have a good faith belief that the use of the material is not authorized by the copyright owner, its agent, or the law</li>
                    <li>A statement that the information in your notice is accurate and, under penalty of perjury, that you are the copyright owner or authorized to act on behalf of the copyright owner</li>
                    <li>Your electronic or physical signature</li>
                  </ul>
                </div>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">How to Submit Your Notice</h2>
                <p className="text-foreground/80 mb-4">
                  Please send your complete DMCA notice to our designated copyright agent:
                </p>
                
                <div className="bg-card p-6 rounded-lg">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Copyright Agent Contact Information</h3>
                  <p className="text-foreground/80 mb-2">
                    <strong>Email:</strong> <a href="mailto:dmca@happywheels2.org" className="text-primary hover:text-primary/80 underline">dmca@happywheels2.org</a>
                  </p>
                  <p className="text-foreground/80 mb-2">
                    <strong>Subject Line:</strong> DMCA Copyright Infringement Notice
                  </p>
                  <p className="text-foreground/80">
                    <strong>Response Time:</strong> We will review and respond to valid notices within 2-3 business days.
                  </p>
                </div>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Counter-Notification</h2>
                <p className="text-foreground/80 mb-4">
                  If you believe your content or custom level was removed or disabled by mistake or misidentification, you have the right to submit a counter-notification. A valid counter-notification must include:
                </p>
                
                <div className="bg-card p-6 rounded-lg">
                  <ul className="list-disc pl-6 text-foreground/80 space-y-2">
                    <li>Your name, address, phone number, and email address</li>
                    <li>Identification of the material that was removed or disabled and its previous location on the website</li>
                    <li>A statement under penalty of perjury that you have a good faith belief that the material was removed or disabled as a result of mistake or misidentification</li>
                    <li>A statement that you consent to the jurisdiction of the federal district court for your judicial district, or if outside the United States, to any judicial district in which the service provider may be found, and that you will accept service of process</li>
                    <li>Your electronic or physical signature</li>
                  </ul>
                </div>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Important Disclaimer</h2>
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded text-black">
                  <p className="text-sm font-medium">
                    <strong>Warning:</strong> Under Section 512(f) of the DMCA, any person who knowingly materially misrepresents that material or activity is infringing may be subject to liability for damages, including court costs and attorney fees.
                  </p>
                </div>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Our Action and Response</h2>
                <div className="bg-card p-6 rounded-lg">
                  <ol className="list-decimal pl-6 text-foreground/80 space-y-2">
                    <li>We will acknowledge receipt of your DMCA notice via email.</li>
                    <li>Our legal team will review the claim to ensure it meets all statutory requirements.</li>
                    <li>If the notice is valid, we will promptly remove or disable access to the infringing content.</li>
                    <li>We will attempt to contact the publisher of the allegedly infringing level or content to notify them of our action.</li>
                    <li>If a valid counter-notification is received, we may restore the removed material unless the copyright owner files a court action.</li>
                  </ol>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}