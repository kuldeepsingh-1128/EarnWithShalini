import { useState } from 'react';
import { Calendar, Download, FileText } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { publicService } from '@/services/publicService';
import { formatDate, formatFileSize, getSafeExternalUrl } from '@/utils/formatters';
import { useToast } from '@/context/ToastContext';

export default function NoteCard({ note }) {
  const { showToast } = useToast();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      let targetUrl = getSafeExternalUrl(note.fileUrl);

      if (note._id) {
        const result = await publicService.recordNoteDownload(note._id);
        targetUrl = getSafeExternalUrl(result?.fileUrl) || targetUrl;
      }

      if (!targetUrl) {
        showToast({
          type: 'error',
          title: 'File unavailable',
          message: 'PDF link is not available right now.',
        });
        return;
      }

      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    } catch {
      const fallbackUrl = getSafeExternalUrl(note.fileUrl);
      if (fallbackUrl) {
        window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
      } else {
        showToast({
          type: 'error',
          title: 'Download failed',
          message: 'Unable to open this PDF note right now.',
        });
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative aspect-[16/9] overflow-hidden border-b border-cream-100 bg-cream-100/70">
        {note.thumbnailUrl ? (
          <img
            src={note.thumbnailUrl}
            alt={note.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-sage-50 text-forest-800">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
              <FileText className="h-7 w-7 text-forest-800" />
            </div>
            <span className="mt-2 text-[11px] font-bold uppercase tracking-widest text-sage-600">
              PDF Study Note
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <Badge tone="forest" className="bg-white/95 backdrop-blur-sm">
            {note.category?.name || 'Notes'}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-500">
          {note.createdAt && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-forest-700" />
              {formatDate(note.createdAt)}
            </span>
          )}
          {note.fileSizeBytes > 0 && (
            <span>PDF • {formatFileSize(note.fileSizeBytes)}</span>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-2 font-display text-lg font-bold text-charcoal-900">
          {note.title}
        </h3>

        {note.description && (
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-charcoal-500">
            {note.description}
          </p>
        )}

        <div className="mt-5 border-t border-cream-100 pt-4">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-900 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {downloading ? 'Preparing PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>
    </article>
  );
}
