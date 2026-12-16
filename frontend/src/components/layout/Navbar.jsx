import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Leaf, Menu, X, Youtube } from 'lucide-react';
import { usePublicSettings } from '@/hooks/usePublicQueries';
import { DEFAULT_SITE_SETTINGS, YOUTUBE_CHANNEL_URL } from '@/utils/siteDefaults';
import { getSafeExternalUrl } from '@/utils/formatters';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/videos', label: 'Videos' },
  { to: '/courses', label: 'Courses' },
  { to: '/notes', label: 'Notes' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: settingsData } = usePublicSettings();
  const settings = settingsData || DEFAULT_SITE_SETTINGS;
  const youtubeUrl =
    getSafeExternalUrl(settings.socialLinks?.youtube) || YOUTUBE_CHANNEL_URL;

  const linkClass = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition-colors ${
      isActive
        ? 'text-forest-800 font-semibold after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-gold-500'
        : 'text-charcoal-700 hover:text-forest-800'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200/90 bg-cream-50/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-xl"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-gold-400 shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block font-display text-lg font-extrabold tracking-tight text-charcoal-900">
              {settings.brandName || 'Earn With Shalini'}
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-forest-700">
              Learning Platform
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-gold-600 hover:shadow-md"
          >
            <Youtube className="h-4 w-4" />
            <span>Subscribe</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cream-200 bg-white text-charcoal-900 transition hover:border-forest-700 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-cream-200 bg-white px-4 py-5 shadow-lg lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-forest-50 text-forest-800'
                      : 'text-charcoal-700 hover:bg-cream-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-cream-200 pt-4">
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-gold-600"
            >
              <Youtube className="h-4 w-4" />
              <span>Subscribe on YouTube</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
