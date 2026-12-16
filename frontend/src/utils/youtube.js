/**
 * Extract YouTube video ID and detect whether the link is a YouTube Short.
 * Supports watch?v=, youtu.be/, shorts/, embed/, and live/ formats.
 */
export function parseYouTubeUrl(rawUrl = '') {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { videoId: null, isShort: false, embedUrl: '', thumbnailUrl: '' };
  }

  const trimmed = rawUrl.trim();
  const isShort = /youtube\.com\/shorts\//i.test(trimmed);

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/,
  ];

  let videoId = null;
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) {
      videoId = match[1];
      break;
    }
  }

  if (!videoId && /^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    videoId = trimmed;
  }

  if (!videoId) {
    return { videoId: null, isShort: false, embedUrl: '', thumbnailUrl: '' };
  }

  return {
    videoId,
    isShort,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}
