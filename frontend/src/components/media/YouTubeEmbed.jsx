import { parseYouTubeUrl } from '@/utils/youtube';

export default function YouTubeEmbed({
  youtubeVideoId,
  youtubeUrl,
  title = 'YouTube video player',
  isShort = false,
  autoplay = false,
}) {
  const parsed = youtubeVideoId
    ? {
        videoId: youtubeVideoId,
        isShort,
        embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeVideoId}?rel=0${
          autoplay ? '&autoplay=1' : ''
        }`,
      }
    : parseYouTubeUrl(youtubeUrl);

  if (!parsed.videoId) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-2xl bg-cream-100 text-sm text-charcoal-500">
        Video embed unavailable.
      </div>
    );
  }

  const embedSrc = autoplay && !parsed.embedUrl.includes('autoplay=1')
    ? `${parsed.embedUrl}&autoplay=1`
    : parsed.embedUrl;

  return (
    <div
      className={`mx-auto w-full overflow-hidden rounded-2xl bg-charcoal-900 shadow-inner ${
        isShort || parsed.isShort ? 'aspect-[9/16] max-h-[72vh] max-w-sm' : 'aspect-video'
      }`}
    >
      <iframe
        src={embedSrc}
        title={title}
        className="h-full w-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
