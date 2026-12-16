import { Link } from 'react-router-dom';
import { Leaf, Mail, MapPin, Phone, Youtube, Lock } from 'lucide-react';
import { usePublicSettings } from '@/hooks/usePublicQueries';
import { DEFAULT_SITE_SETTINGS, YOUTUBE_CHANNEL_URL } from '@/utils/siteDefaults';
import { getSafeExternalUrl } from '@/utils/formatters';

export default function Footer() {
  const { data: settingsData } = usePublicSettings();
  const settings = settingsData || DEFAULT_SITE_SETTINGS;
  const socialLinks = settings.socialLinks || {};
  const contact = settings.contact || {};
  const compliance = settings.compliance || DEFAULT_SITE_SETTINGS.compliance;
  const youtubeUrl = getSafeExternalUrl(socialLinks.youtube) || YOUTUBE_CHANNEL_URL;

  const extraSocials = [
    { key: 'instagram', label: 'Instagram', url: getSafeExternalUrl(socialLinks.instagram) },
    { key: 'facebook', label: 'Facebook', url: getSafeExternalUrl(socialLinks.facebook) },
    { key: 'linkedin', label: 'LinkedIn', url: getSafeExternalUrl(socialLinks.linkedin) },
    { key: 'whatsapp', label: 'WhatsApp', url: getSafeExternalUrl(socialLinks.whatsapp) },
  ].filter((item) => Boolean(item.url));

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-forest-900 text-cream-100">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-gold-400 ring-1 ring-white/10">
                <Leaf className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-extrabold text-white">
                {settings.brandName || 'Earn With Shalini'}
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-forest-200">
              An independent personal branding and educational learning platform by Shalini
              Shekhawat featuring curated YouTube videos, courses, and study notes.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-gold-500"
              >
                <Youtube className="h-4 w-4 text-red-400" />
                <span>YouTube Channel</span>
              </a>
              {extraSocials.map((item) => (
                <a
                  key={item.key}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-forest-100 transition hover:border-gold-400 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200">
              <li>
                <Link to="/" className="transition hover:text-gold-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-gold-400">
                  About Shalini
                </Link>
              </li>
              <li>
                <Link to="/videos" className="transition hover:text-gold-400">
                  YouTube Videos
                </Link>
              </li>
              <li>
                <Link to="/courses" className="transition hover:text-gold-400">
                  Courses
                </Link>
              </li>
              <li>
                <Link to="/notes" className="transition hover:text-gold-400">
                  Study Notes
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Policies &amp; Transparency
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200">
              <li>
                <Link to="/privacy-policy" className="transition hover:text-gold-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-gold-400">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="transition hover:text-gold-400">
                  Business &amp; FLP Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-gold-400">
                  Contact Enquiry
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Contact
            </h3>
            {contact.showPublicContactInfo &&
            (contact.publicEmail || contact.publicPhone || contact.location) ? (
              <ul className="mt-4 space-y-3 text-sm text-forest-200">
                {contact.publicEmail && (
                  <li className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <a
                      href={`mailto:${contact.publicEmail}`}
                      className="break-all transition hover:text-white"
                    >
                      {contact.publicEmail}
                    </a>
                  </li>
                )}
                {contact.publicPhone && (
                  <li className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <span>{contact.publicPhone}</span>
                  </li>
                )}
                {contact.location && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <span>{contact.location}</span>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-forest-200">
                Have questions about courses, videos, or learning materials? Reach out directly
                through our online contact form.
              </p>
            )}
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-gold-400 hover:bg-white/10"
            >
              Send an Enquiry
            </Link>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-forest-800/60 p-4 text-xs leading-relaxed text-forest-200">
          <strong className="font-semibold text-gold-400">Educational &amp; FLP Disclaimer: </strong>
          {compliance.flpDisclaimer}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-forest-200 sm:flex-row">
          <p>
            &copy; {currentYear} {settings.brandName || 'Earn With Shalini'}. All rights reserved.
          </p>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-forest-200/80 transition hover:text-white"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Admin Portal</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
