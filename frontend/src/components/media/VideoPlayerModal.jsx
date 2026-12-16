import { ExternalLink } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import YouTubeEmbed from './YouTubeEmbed';
import { getSafeExternalUrl } from '@/utils/formatters';

export default function VideoPlayerModal({ video, onClose }) {
  if (!video) return null;

  const isShort = video.videoType === 'short';
  const youtubeWatchUrl =
    getSafeExternalUrl(video.youtubeUrl) ||
    (video.youtubeVideoId ? `https://www.youtube.com/watch?v=${video.youtubeVideoId}` : '');

  return (
    <Modal
      isOpen={Boolean(video)}
      onClose={onClose}
      title={video.title}
      maxWidth={isShort ? 'max-w-lg' : 'max-w-3xl'}
    >
      <YouTubeEmbed
        youtubeVideoId={video.youtubeVideoId}
        youtubeUrl={video.youtubeUrl}
        title={video.title}
        isShort={isShort}
        autoplay
      />

      {video.description && (
        <p className="mt-4 text-sm leading-relaxed text-charcoal-500">
          {video.description}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-4">
        <span className="text-xs font-medium text-charcoal-500">
          {video.category?.name || 'Educational Video'}
        </span>
        {youtubeWatchUrl && (
          <Button href={youtubeWatchUrl} external variant="forest" size="sm">
            Watch on YouTube
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </Modal>
  );
}
