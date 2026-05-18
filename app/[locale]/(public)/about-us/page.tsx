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
    title: `About Happy Wheels | ${t('title')}`,
    description: 'Learn about Happy Wheels - the legendary physics-based ragdoll platformer featuring unique characters, chaotic obstacle courses, and a powerful level editor.',
    alternates: {
      languages: alternatesLanguage('/about-us'),
    }
  };
}

export default async function AboutUsPage({ params }: Props) {
  const { locale = defaultLocale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const settings = await getHomeSettings(locale);

  return (
    <AppLayout categories={settings.categories}>
      <div className="bg-background min-h-screen pt-5 pb-5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-foreground mb-8 text-center">About Happy Wheels</h1>
            
            <div className="prose prose-lg max-w-none">
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Welcome to the World of Happy Wheels</h2>
                <p className="text-foreground/80 mb-4">
                  Happy Wheels is a legendary physics-based ragdoll platformer that has redefined web and browser gaming since its release in 2010. Created by Jim Bonacci, the game has become a massive global phenomenon, beloved by millions for its dark humor, high difficulty, and hilariously unpredictable physics-driven gameplay.
                </p>
                <p className="text-foreground/80">
                  In Happy Wheels, players choose from a roster of highly unique and unconventional characters—each riding a different, often poorly suited vehicle—to navigate through lethal obstacle courses filled with spikes, mines, wrecking balls, giant saws, and gravity-defying tracks. The goal is simple: reach the finish line. However, in the chaotic world of Happy Wheels, surviving with all your limbs intact is a rare and rewarding achievement.
                </p>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">What Makes Happy Wheels Special</h2>
                <ul className="list-disc pl-6 text-foreground/80 space-y-3">
                  <li><strong>Ragdoll Physics Engine:</strong> A realistic, highly chaotic physics system that makes every collision, crash, and fall unique and incredibly funny.</li>
                  <li><strong>Diverse Characters:</strong> Play as iconic characters like Wheelchair Guy, Segway Pole, Irresponsible Dad, and Effective Shopper, each offering distinct mechanics.</li>
                  <li><strong>Brutal Obstacle Courses:</strong> Hundreds of official levels designed to test your reflexes, timing, balance, and patience.</li>
                  <li><strong>Infinite Level Replayability:</strong> A powerful, built-in level editor has allowed the community to create and share millions of custom maps.</li>
                  <li><strong>Dark Humor & Entertainment:</strong> Hilarious and exaggerated accident animations that turn every failure into a comical highlight.</li>
                  <li><strong>Instant Browser Access:</strong> Play directly in your web browser without any downloads, installs, or logins required.</li>
                </ul>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Game Features & Roster</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-card p-6 rounded-lg">
                    <h3 className="text-xl font-semibold text-foreground mb-3">Iconic Characters</h3>
                    <ul className="text-foreground/80 space-y-2">
                      <li>• <strong>Wheelchair Guy:</strong> Equipped with a powerful but unstable jet engine.</li>
                      <li>• <strong>Segway Pole:</strong> A businessman with great speed and stability.</li>
                      <li>• <strong>Irresponsible Dad:</strong> A father riding a bicycle with his son sitting behind.</li>
                      <li>• <strong>Effective Shopper:</strong> A lady navigating the chaos in a heavy shopping cart.</li>
                      <li>• <strong>Moped Couple:</strong> A duo whose shared weight adds a complex physics dynamic.</li>
                    </ul>
                  </div>
                  <div className="bg-card p-6 rounded-lg">
                    <h3 className="text-xl font-semibold text-foreground mb-3">Gameplay Mechanics</h3>
                    <ul className="text-foreground/80 space-y-2">
                      <li>• Advanced character and vehicle physics control</li>
                      <li>• Eject mechanics to let your character fly or crawl to victory</li>
                      <li>• Community-driven level browser with millions of user-created maps</li>
                      <li>• Diverse level themes: from stunts and pogo to bottle flips and puzzles</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-foreground mb-4">Join the Happy Wheels Community</h2>
                <p className="text-foreground/80 mb-4">
                  Happy Wheels brings together a passionate global community of gamers, content creators, and level designers. Thanks to the creative genius of players worldwide, you will never run out of tracks to conquer. Whether you are aiming to top the speedrun leaderboards, design the ultimate gauntlet, or just have a good laugh, Happy Wheels is the place for you.
                </p>
                <p className="text-foreground/80">
                  Ready to test your survival skills? Launch Happy Wheels today, pick your favorite vehicle, and see if you can make it to the finish line in one piece!
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}