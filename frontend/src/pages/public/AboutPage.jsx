import { ArrowRight, BookOpen, Compass, ShieldAlert, Target, Youtube } from 'lucide-react';
import { usePublicSettings } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DEFAULT_SITE_SETTINGS, YOUTUBE_CHANNEL_URL } from '@/utils/siteDefaults';
import { getSafeExternalUrl } from '@/utils/formatters';
import PageBanner from '@/components/ui/PageBanner';
import PortraitFrame from '@/components/ui/PortraitFrame';
import Button from '@/components/ui/Button';

export default function AboutPage() {
  usePageMeta({
    title: 'About Shalini Shekhawat',
    description:
      'Learn about Shalini Shekhawat, her mission, educational resources, YouTube channel @EarnWithShalini, and independent association with Forever Living Products.',
  });

  const { data: settingsData } = usePublicSettings();
  const settings = settingsData || DEFAULT_SITE_SETTINGS;
  const about = { ...DEFAULT_SITE_SETTINGS.about, ...(settings.about || {}) };
  const hero = { ...DEFAULT_SITE_SETTINGS.hero, ...(settings.hero || {}) };
  const compliance = {
    ...DEFAULT_SITE_SETTINGS.compliance,
    ...(settings.compliance || {}),
  };
  const youtubeUrl =
    getSafeExternalUrl(settings.socialLinks?.youtube) || YOUTUBE_CHANNEL_URL;

  return (
    <>
      <PageBanner
        eyebrow="Personal Brand & Mission"
        title="About Shalini Shekhawat"
        description={about.shortBio}
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <PortraitFrame
              imageUrl={about.portraitUrl || hero.portraitUrl}
              alt="Shalini Shekhawat"
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                Journey &amp; Background
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-charcoal-900 sm:text-3xl">
                {about.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-charcoal-500">
                {about.journey}
              </p>
            </div>

            <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-charcoal-900">
                    Educational Content Focus
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal-500">
                    {about.educationalFocus}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-card">
                <Target className="h-6 w-6 text-forest-800" />
                <h3 className="mt-3 font-display text-base font-bold text-charcoal-900">
                  Mission
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal-500">
                  {about.mission}
                </p>
              </div>

              <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-card">
                <Compass className="h-6 w-6 text-gold-600" />
                <h3 className="mt-3 font-display text-base font-bold text-charcoal-900">
                  Vision
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal-500">
                  {about.vision}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Association with Forever Living Products & Transparency */}
      <section className="border-y border-cream-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-forest-200 bg-forest-50/60 p-7 sm:p-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-800 text-gold-400">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-800">
                  Transparency Notice
                </p>
                <h2 className="mt-1.5 font-display text-xl font-bold text-charcoal-900 sm:text-2xl">
                  Association with Forever Living Products (FLP)
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-700 sm:text-base">
                  {about.flpAssociation}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-charcoal-500 sm:text-sm">
                  {compliance.flpDisclaimer}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* YouTube & Contact CTA */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest-800 p-8 text-white shadow-card sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Connect &amp; Learn on @EarnWithShalini
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-forest-200 sm:text-base">
                Subscribe to Shalini&apos;s YouTube channel for regular educational videos, or send
                an enquiry if you have questions about the learning materials.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={youtubeUrl} external variant="gold" size="lg">
                <Youtube className="h-4 w-4" />
                <span>YouTube Channel</span>
              </Button>
              <Button to="/contact" variant="outline-light" size="lg">
                <span>Contact Shalini</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
