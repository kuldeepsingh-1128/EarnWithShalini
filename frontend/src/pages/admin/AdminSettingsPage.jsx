import { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { adminService } from '@/services/adminService';
import { useAdminMutation, useAdminSettings } from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DEFAULT_SITE_SETTINGS } from '@/utils/siteDefaults';
import Button from '@/components/ui/Button';

const TABS = [
  { id: 'hero', label: 'Brand & Hero' },
  { id: 'about', label: 'About Shalini' },
  { id: 'contact', label: 'Social & Contact' },
  { id: 'compliance', label: 'Policies & FLP Disclaimer' },
];

export default function AdminSettingsPage() {
  usePageMeta({ title: 'Website Settings' });

  const { showToast } = useToast();
  const { data: settingsData, isLoading } = useAdminSettings();
  const updateMutation = useAdminMutation(adminService.updateSettings);

  const [activeTab, setActiveTab] = useState('hero');
  const [formState, setFormState] = useState(DEFAULT_SITE_SETTINGS);
  const [heroPortraitFile, setHeroPortraitFile] = useState(null);
  const [aboutPortraitFile, setAboutPortraitFile] = useState(null);

  useEffect(() => {
    if (settingsData) {
      setFormState({
        brandName: settingsData.brandName || DEFAULT_SITE_SETTINGS.brandName,
        hero: { ...DEFAULT_SITE_SETTINGS.hero, ...(settingsData.hero || {}) },
        about: { ...DEFAULT_SITE_SETTINGS.about, ...(settingsData.about || {}) },
        socialLinks: { ...DEFAULT_SITE_SETTINGS.socialLinks, ...(settingsData.socialLinks || {}) },
        contact: { ...DEFAULT_SITE_SETTINGS.contact, ...(settingsData.contact || {}) },
        compliance: { ...DEFAULT_SITE_SETTINGS.compliance, ...(settingsData.compliance || {}) },
      });
    }
  }, [settingsData]);

  const updateSection = (section, field, value) => {
    setFormState((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('brandName', formState.brandName);
    fd.append('hero', JSON.stringify(formState.hero));
    fd.append('about', JSON.stringify(formState.about));
    fd.append('socialLinks', JSON.stringify(formState.socialLinks));
    fd.append('contact', JSON.stringify(formState.contact));
    fd.append('compliance', JSON.stringify(formState.compliance));

    if (heroPortraitFile) fd.append('heroPortrait', heroPortraitFile);
    if (aboutPortraitFile) fd.append('aboutPortrait', aboutPortraitFile);

    try {
      await updateMutation.mutateAsync(fd);
      setHeroPortraitFile(null);
      setAboutPortraitFile(null);
      showToast({
        type: 'success',
        title: 'Settings saved',
        message: 'Website content and configuration updated.',
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Save failed', message: err?.message });
    }
  };

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white shadow-card" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Website Settings</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Update hero copy, portraits, About Shalini content, social links, and legal text.
          </p>
        </div>

        <Button type="submit" variant="forest" size="md" disabled={updateMutation.isPending}>
          <Save className="h-4 w-4" />
          <span>{updateMutation.isPending ? 'Saving...' : 'Save Settings'}</span>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-forest-800 text-white'
                : 'border border-cream-200 bg-white text-charcoal-700 hover:border-forest-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-card sm:p-8">
        {activeTab === 'hero' && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Brand Name
              </label>
              <input
                type="text"
                value={formState.brandName}
                onChange={(e) => setFormState((p) => ({ ...p, brandName: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Hero Eyebrow
              </label>
              <input
                type="text"
                value={formState.hero.eyebrow}
                onChange={(e) => updateSection('hero', 'eyebrow', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Hero Headline
              </label>
              <input
                type="text"
                value={formState.hero.headline}
                onChange={(e) => updateSection('hero', 'headline', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Hero Supporting Text
              </label>
              <textarea
                rows={3}
                value={formState.hero.subheadline}
                onChange={(e) => updateSection('hero', 'subheadline', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Primary Button Label
                </label>
                <input
                  type="text"
                  value={formState.hero.primaryCtaText}
                  onChange={(e) => updateSection('hero', 'primaryCtaText', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Secondary Button Label
                </label>
                <input
                  type="text"
                  value={formState.hero.secondaryCtaText}
                  onChange={(e) => updateSection('hero', 'secondaryCtaText', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Hero Portrait Photo (JPEG/PNG/WebP)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                {formState.hero.portraitUrl && (
                  <img
                    src={formState.hero.portraitUrl}
                    alt="Current hero portrait"
                    className="h-16 w-16 rounded-xl border border-cream-200 object-cover"
                  />
                )}
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/50 px-4 py-2.5 text-xs font-semibold text-charcoal-700 hover:border-forest-700">
                  <Upload className="h-4 w-4 text-forest-800" />
                  <span>{heroPortraitFile ? heroPortraitFile.name : 'Upload Hero Portrait...'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setHeroPortraitFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                About Section Heading
              </label>
              <input
                type="text"
                value={formState.about.heading}
                onChange={(e) => updateSection('about', 'heading', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Short Bio (Homepage Preview)
              </label>
              <textarea
                rows={3}
                value={formState.about.shortBio}
                onChange={(e) => updateSection('about', 'shortBio', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Professional Journey
              </label>
              <textarea
                rows={4}
                value={formState.about.journey}
                onChange={(e) => updateSection('about', 'journey', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Mission
                </label>
                <textarea
                  rows={3}
                  value={formState.about.mission}
                  onChange={(e) => updateSection('about', 'mission', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Vision
                </label>
                <textarea
                  rows={3}
                  value={formState.about.vision}
                  onChange={(e) => updateSection('about', 'vision', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Educational Content Focus
              </label>
              <textarea
                rows={3}
                value={formState.about.educationalFocus}
                onChange={(e) => updateSection('about', 'educationalFocus', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Forever Living Products (FLP) Association Statement
              </label>
              <textarea
                rows={3}
                value={formState.about.flpAssociation}
                onChange={(e) => updateSection('about', 'flpAssociation', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Pull Quote
              </label>
              <input
                type="text"
                value={formState.about.pullQuote}
                onChange={(e) => updateSection('about', 'pullQuote', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                About Page Portrait (Optional)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                {formState.about.portraitUrl && (
                  <img
                    src={formState.about.portraitUrl}
                    alt="About portrait"
                    className="h-16 w-16 rounded-xl border border-cream-200 object-cover"
                  />
                )}
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/50 px-4 py-2.5 text-xs font-semibold text-charcoal-700 hover:border-forest-700">
                  <Upload className="h-4 w-4 text-forest-800" />
                  <span>{aboutPortraitFile ? aboutPortraitFile.name : 'Upload About Portrait...'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setAboutPortraitFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-charcoal-900">Social Links</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {['youtube', 'instagram', 'facebook', 'linkedin', 'whatsapp'].map((network) => (
                  <div key={network}>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                      {network} URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={formState.socialLinks[network] || ''}
                      onChange={(e) => updateSection('socialLinks', network, e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-cream-200 pt-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-charcoal-900">
                    Public Contact Details
                  </h2>
                  <p className="text-xs text-charcoal-500">
                    Private contact details remain hidden from visitors unless you explicitly turn
                    this toggle on.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold text-forest-800">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded accent-forest-800"
                    checked={Boolean(formState.contact.showPublicContactInfo)}
                    onChange={(e) =>
                      updateSection('contact', 'showPublicContactInfo', e.target.checked)
                    }
                  />
                  <span>Show publicly</span>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Public Email
                  </label>
                  <input
                    type="email"
                    value={formState.contact.publicEmail || ''}
                    onChange={(e) => updateSection('contact', 'publicEmail', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Public Phone
                  </label>
                  <input
                    type="text"
                    value={formState.contact.publicPhone || ''}
                    onChange={(e) => updateSection('contact', 'publicPhone', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    City / Region
                  </label>
                  <input
                    type="text"
                    value={formState.contact.location || ''}
                    onChange={(e) => updateSection('contact', 'location', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                FLP &amp; Educational Disclaimer
              </label>
              <textarea
                rows={4}
                value={formState.compliance.flpDisclaimer}
                onChange={(e) => updateSection('compliance', 'flpDisclaimer', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Privacy Policy
              </label>
              <textarea
                rows={5}
                value={formState.compliance.privacyPolicy}
                onChange={(e) => updateSection('compliance', 'privacyPolicy', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Terms &amp; Conditions
              </label>
              <textarea
                rows={5}
                value={formState.compliance.termsAndConditions}
                onChange={(e) => updateSection('compliance', 'termsAndConditions', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
