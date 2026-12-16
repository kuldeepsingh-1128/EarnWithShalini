import { ShieldCheck } from 'lucide-react';
import { usePublicSettings } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DEFAULT_SITE_SETTINGS } from '@/utils/siteDefaults';
import PageBanner from '@/components/ui/PageBanner';

const PAGE_COPY = {
  privacy: {
    eyebrow: 'Legal & Privacy',
    title: 'Privacy Policy',
    field: 'privacyPolicy',
  },
  terms: {
    eyebrow: 'Legal & Usage',
    title: 'Terms & Conditions',
    field: 'termsAndConditions',
  },
  disclaimer: {
    eyebrow: 'Transparency & Compliance',
    title: 'Business & FLP Educational Disclaimer',
    field: 'flpDisclaimer',
  },
};

export default function LegalPage({ type = 'disclaimer' }) {
  const config = PAGE_COPY[type] || PAGE_COPY.disclaimer;
  const { data: settingsData } = usePublicSettings();
  const compliance = {
    ...DEFAULT_SITE_SETTINGS.compliance,
    ...(settingsData?.compliance || {}),
  };

  usePageMeta({
    title: config.title,
    description: `${config.title} for Earn With Shalini.`,
  });

  return (
    <>
      <PageBanner
        eyebrow={config.eyebrow}
        title={config.title}
        description="Clear policies and disclosures for visitors of Earn With Shalini."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-cream-200 bg-white p-7 shadow-card sm:p-10">
            <div className="flex items-center gap-3 text-forest-800">
              <ShieldCheck className="h-6 w-6" />
              <h2 className="font-display text-xl font-bold text-charcoal-900">
                {config.title}
              </h2>
            </div>

            <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-charcoal-700 sm:text-base">
              {compliance[config.field]}
            </div>

            {type !== 'disclaimer' && (
              <div className="mt-8 rounded-2xl border border-forest-200 bg-forest-50/70 p-5 text-xs leading-relaxed text-charcoal-700 sm:text-sm">
                <strong className="font-semibold text-forest-900">
                  Independent Platform Notice:{' '}
                </strong>
                {compliance.flpDisclaimer}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
