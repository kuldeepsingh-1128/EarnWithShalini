import { ExternalLink, Play, Smartphone } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { parseYouTubeUrl } from '@/utils/youtube';
import { getSafeExternalUrl } from '@/utils/formatters';

export default function VideoCard({ video, onPlay }) {
  const parsed = parseYouTubeUrl(video.youtubeUrl);
  const videoId = video.youtubeVideoId || parsed.videoId;
  const thumbnail =
    video.thumbnailUrl ||
    (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '');
  const isShort = video.videoType === 'short' || parsed.isShort;
  const watchUrl =
    getSafeExternalUrl(video.youtubeUrl) ||
    (videoId ? `https://www.youtube.com/watch?v=${videoId}` : '');

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <button
        type="button"
        onClick={() => onPlay(video)}
        className="relative aspect-video w-full overflow-hidden bg-charcoal-900 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
      >
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-forest-800 text-cream-100">
            <Play className="h-10 w-10" />
          </div>
        )}

        <div className="absolute inset-0 bg-charcoal-900/20 transition group-hover:bg-charcoal-900/35" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {video.category?.name && (
            <Badge tone="forest" className="bg-white/95 backdrop-blur-sm">
              {video.category.name}
            </Badge>
          )}
          {isShort && (
            <Badge tone="gold" className="bg-white/95 backdrop-blur-sm">
              <Smartphone className="h-3 w-3" />
              Short
            </Badge>
          )}
        </div>

        <span className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-forest-800 shadow-lg transition-transform duration-200 group-hover:scale-110">
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        </span>
      </button>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-display text-base font-bold text-charcoal-900 sm:text-lg">
          {video.title}
        </h3>
        {video.description && (
          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-charcoal-500">
            {video.description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-cream-100 pt-4">
          <button
            type="button"
            onClick={() => onPlay(video)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 transition hover:text-gold-600"
          >
            <Play className="h-3.5 w-3.5" />
            Play Here
          </button>

          {watchUrl && (
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-500 transition hover:text-forest-800"
            >
              Watch on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
