import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye,
  EyeOff,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Video as VideoIcon,
} from 'lucide-react';
import { adminService } from '@/services/adminService';
import {
  useAdminCategories,
  useAdminMutation,
  useAdminVideos,
} from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { parseYouTubeUrl } from '@/utils/youtube';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import SearchInput from '@/components/ui/SearchInput';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmModal from '@/components/admin/ConfirmModal';
import VideoPlayerModal from '@/components/media/VideoPlayerModal';

const videoSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  youtubeUrl: z
    .string()
    .trim()
    .refine((val) => Boolean(parseYouTubeUrl(val).videoId), {
      message: 'Please enter a valid YouTube video or Shorts URL.',
    }),
  description: z.string().trim().max(3000).optional().default(''),
  category: z.string().optional().default(''),
  videoType: z.enum(['standard', 'short']),
  duration: z.string().trim().max(30).optional().default(''),
  tagsText: z.string().trim().optional().default(''),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export default function AdminVideosPage() {
  usePageMeta({ title: 'Manage Videos' });

  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);

  const { data: categories = [] } = useAdminCategories();
  const videoCategories = useMemo(
    () => categories.filter((c) => c.scope === 'all' || c.scope === 'video'),
    [categories]
  );

  const { data, isLoading } = useAdminVideos({
    q: search.trim() || undefined,
    page,
    limit: 10,
  });
  const videos = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  const createMutation = useAdminMutation(adminService.createVideo);
  const updateMutation = useAdminMutation(({ id, payload }) =>
    adminService.updateVideo(id, payload)
  );
  const togglePublishMutation = useAdminMutation(({ id, isPublished }) =>
    adminService.toggleVideoPublish(id, isPublished)
  );
  const toggleFeatureMutation = useAdminMutation(({ id, isFeatured }) =>
    adminService.toggleVideoFeature(id, isFeatured)
  );
  const deleteMutation = useAdminMutation(adminService.deleteVideo);
  const syncMutation = useAdminMutation(() => adminService.syncYouTube({ maxResults: 15 }));

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(videoSchema),
    defaultValues: {
      title: '',
      youtubeUrl: '',
      description: '',
      category: '',
      videoType: 'standard',
      duration: '',
      tagsText: '',
      isFeatured: false,
      isPublished: true,
    },
  });

  const watchedUrl = watch('youtubeUrl');
  const parsedPreview = parseYouTubeUrl(watchedUrl);

  const openCreate = () => {
    setEditing(null);
    reset({
      title: '',
      youtubeUrl: '',
      description: '',
      category: '',
      videoType: 'standard',
      duration: '',
      tagsText: '',
      isFeatured: false,
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (video) => {
    setEditing(video);
    reset({
      title: video.title,
      youtubeUrl: video.youtubeUrl,
      description: video.description || '',
      category: video.category?._id || '',
      videoType: video.videoType || 'standard',
      duration: video.duration || '',
      tagsText: (video.tags || []).join(', '),
      isFeatured: Boolean(video.isFeatured),
      isPublished: Boolean(video.isPublished),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const payload = {
      title: values.title,
      youtubeUrl: values.youtubeUrl,
      description: values.description,
      category: values.category || null,
      videoType: values.videoType,
      duration: values.duration,
      tags: values.tagsText
        ? values.tagsText.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      isFeatured: values.isFeatured,
      isPublished: values.isPublished,
    };

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing._id, payload });
        showToast({ type: 'success', title: 'Video updated' });
      } else {
        await createMutation.mutateAsync(payload);
        showToast({ type: 'success', title: 'Video added' });
      }
      setModalOpen(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Save failed', message: err?.message });
    }
  };

  const handleSyncYouTube = async () => {
    try {
      const res = await syncMutation.mutateAsync();
      showToast({ type: 'success', title: 'YouTube Sync Complete', message: res.message });
    } catch (err) {
      showToast({ type: 'info', title: 'YouTube API Sync', message: err?.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Manage Videos</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Add YouTube URLs or Shorts; video IDs and embed players are handled automatically.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={handleSyncYouTube}
            disabled={syncMutation.isPending}
          >
            <RefreshCw className={`h-4 w-4 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
            <span>Sync YouTube API</span>
          </Button>
          <Button variant="forest" size="md" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            <span>Add Video</span>
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-card">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search videos by title or topic..."
          className="max-w-md"
        />
      </div>

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white shadow-card" />
      ) : videos.length === 0 ? (
        <EmptyState
          icon={VideoIcon}
          title="No videos added yet"
          description="Paste any @EarnWithShalini YouTube URL or Short to showcase it on your website."
          action={
            <Button variant="forest" onClick={openCreate}>
              Add First Video
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50/70 text-xs font-bold uppercase tracking-wider text-charcoal-500">
                <tr>
                  <th className="px-5 py-3.5">Video</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Format</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {videos.map((video) => (
                  <tr key={video._id} className="hover:bg-cream-50/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => setPreviewVideo(video)}
                          className="group relative h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-charcoal-900"
                        >
                          <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white opacity-0 transition group-hover:opacity-100">
                            <Play className="h-4 w-4 fill-current" />
                          </span>
                        </button>
                        <div className="min-w-0 max-w-xs">
                          <p className="truncate font-semibold text-charcoal-900">{video.title}</p>
                          <p className="truncate text-xs text-charcoal-500">ID: {video.youtubeVideoId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-charcoal-700">
                      {video.category?.name || '—'}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={video.videoType === 'short' ? 'gold' : 'sage'}>
                        {video.videoType === 'short' ? 'Short' : 'Standard'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await togglePublishMutation.mutateAsync({
                                id: video._id,
                                isPublished: !video.isPublished,
                              });
                            } catch (err) {
                              showToast({ type: 'error', title: 'Update failed', message: err?.message });
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-cream-200 px-2.5 py-1 text-xs font-semibold transition hover:border-forest-700"
                        >
                          {video.isPublished ? (
                            <>
                              <Eye className="h-3.5 w-3.5 text-forest-700" />
                              <span className="text-forest-800">Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5 text-charcoal-500" />
                              <span className="text-charcoal-500">Draft</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await toggleFeatureMutation.mutateAsync({
                                id: video._id,
                                isFeatured: !video.isFeatured,
                              });
                            } catch (err) {
                              showToast({ type: 'error', title: 'Update failed', message: err?.message });
                            }
                          }}
                          title="Toggle featured on homepage"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                            video.isFeatured
                              ? 'border-gold-400 bg-gold-50 text-gold-600'
                              : 'border-cream-200 text-charcoal-500 hover:border-gold-400'
                          }`}
                        >
                          <Star className={`h-3.5 w-3.5 ${video.isFeatured ? 'fill-current' : ''}`} />
                          <span>Featured</span>
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(video)}
                          className="rounded-lg p-2 text-charcoal-600 hover:bg-cream-100 hover:text-forest-800"
                          aria-label={`Edit ${video.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(video)}
                          className="rounded-lg p-2 text-charcoal-600 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${video.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Video' : 'Add YouTube Video'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              YouTube Video URL *
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=... or https://youtube.com/shorts/..."
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('youtubeUrl', {
                onChange: (e) => {
                  const p = parseYouTubeUrl(e.target.value);
                  if (p.videoId) {
                    setValue('videoType', p.isShort ? 'short' : 'standard');
                  }
                },
              })}
            />
            {errors.youtubeUrl && (
              <p className="mt-1 text-xs text-red-600">{errors.youtubeUrl.message}</p>
            )}

            {parsedPreview.videoId && (
              <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-forest-200 bg-forest-50/70 p-2.5">
                <img
                  src={parsedPreview.thumbnailUrl}
                  alt="YouTube thumbnail preview"
                  className="h-12 w-20 rounded-lg object-cover"
                />
                <div className="text-xs">
                  <p className="font-semibold text-forest-900">
                    Detected ID: {parsedPreview.videoId}
                  </p>
                  <p className="text-forest-700">
                    Format: {parsedPreview.isShort ? 'YouTube Short' : 'Standard Video'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Video Title *
            </label>
            <input
              type="text"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('title')}
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Category
              </label>
              <select
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('category')}
              >
                <option value="">Uncategorized</option>
                {videoCategories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Format
              </label>
              <select
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('videoType')}
              >
                <option value="standard">Standard Video</option>
                <option value="short">YouTube Short</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Duration
              </label>
              <input
                type="text"
                placeholder="e.g. 12:40"
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('duration')}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Description
            </label>
            <textarea
              rows={3}
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('description')}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Tags (Comma-separated)
            </label>
            <input
              type="text"
              placeholder="business basics, mindset, skills"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('tagsText')}
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-forest-800"
                {...register('isPublished')}
              />
              <span>Publish immediately</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-gold-500"
                {...register('isFeatured')}
              />
              <span>Feature on Homepage</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-cream-100 pt-4">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="forest" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editing ? 'Save Video' : 'Add Video'}
            </Button>
          </div>
        </form>
      </Modal>

      <VideoPlayerModal video={previewVideo} onClose={() => setPreviewVideo(null)} />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          try {
            await deleteMutation.mutateAsync(deleteTarget._id);
            showToast({ type: 'success', title: 'Video deleted' });
            setDeleteTarget(null);
          } catch (err) {
            showToast({ type: 'error', title: 'Delete failed', message: err?.message });
          }
        }}
        loading={deleteMutation.isPending}
        title="Delete Video"
        message={`Remove "${deleteTarget?.title}" from the video library?`}
      />
    </div>
  );
}
