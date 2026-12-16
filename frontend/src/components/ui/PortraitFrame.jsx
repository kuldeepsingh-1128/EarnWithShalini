import { Leaf, Youtube } from 'lucide-react';
import { YOUTUBE_CHANNEL_URL } from '@/utils/siteDefaults';

/**
 * Editorial frame for Shalini Shekhawat's portrait.
 * Renders the uploaded Cloudinary image when configured in Website Settings,
 * or a refined botanical monogram card until Shalini uploads her actual photo.
 */
export default function PortraitFrame({
  imageUrl,
  alt = 'Shalini Shekhawat — Earn With Shalini',
  badgeText = '@EarnWithShalini',
  aspect = 'aspect-[4/4.3]',
  showYoutubePill = true,
}) {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Organic backdrop shapes inspired by the reference editorial layout */}
      <div
        aria-hidden="true"
        className="absolute -left-5 -top-5 h-36 w-36 rounded-full bg-sage-100/90"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-5 -right-5 h-44 w-44 rounded-[2.5rem] bg-gold-100/75"
      />

      <div className="relative overflow-hidden rounded-[2rem] border border-cream-200 bg-white p-3 shadow-card">
        <div className={`relative overflow-hidden rounded-[1.5rem] bg-forest-800 ${aspect}`}>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={alt}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-between bg-forest-800 p-8 text-center text-cream-50">
              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cream-100">
                  <Leaf className="h-3.5 w-3.5 text-gold-400" />
                  Personal Brand
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />
              </div>

              <div className="my-auto flex flex-col items-center">
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-gold-400/60 bg-forest-900/80 shadow-inner">
                  <span className="font-display text-4xl font-extrabold tracking-tight text-gold-400">
                    SS
                  </span>
                </div>
                <p className="mt-5 font-display text-xl font-bold text-white">
                  Shalini Shekhawat
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-forest-200">
                  Earn With Shalini
                </p>
              </div>

              <div className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-forest-100">
                Educational Videos • Courses • Study Notes
              </div>
            </div>
          )}

          {showYoutubePill && (
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-cream-200 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-charcoal-900 shadow-md backdrop-blur-sm transition hover:bg-white"
            >
              <Youtube className="h-4 w-4 text-red-600" />
              <span>{badgeText}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
