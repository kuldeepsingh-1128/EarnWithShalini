import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminService } from '@/services/adminService';
import {
  useAdminCategories,
  useAdminMutation,
  useAdminNotes,
} from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatDate, formatFileSize } from '@/utils/formatters';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import SearchInput from '@/components/ui/SearchInput';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmModal from '@/components/admin/ConfirmModal';

const noteSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().max(2000).optional().default(''),
  category: z.string().optional().default(''),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export default function AdminNotesPage() {
  usePageMeta({ title: 'Manage Notes' });

  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: categories = [] } = useAdminCategories();
  const noteCategories = useMemo(
    () => categories.filter((c) => c.scope === 'all' || c.scope === 'note'),
    [categories]
  );

  const { data, isLoading } = useAdminNotes({
    q: search.trim() || undefined,
    page,
    limit: 10,
  });
  const notes = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  const createMutation = useAdminMutation(adminService.createNote);
  const updateMutation = useAdminMutation(({ id, formData }) =>
    adminService.updateNote(id, formData)
  );
  const publishMutation = useAdminMutation(({ id, isPublished }) =>
    adminService.toggleNotePublish(id, isPublished)
  );
  const featureMutation = useAdminMutation(({ id, isFeatured }) =>
    adminService.toggleNoteFeature(id, isFeatured)
  );
  const deleteMutation = useAdminMutation(adminService.deleteNote);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      isFeatured: false,
      isPublished: true,
    },
  });

  const openCreate = () => {
    setEditing(null);
    setPdfFile(null);
    setThumbFile(null);
    reset({
      title: '',
      description: '',
      category: '',
      isFeatured: false,
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setEditing(note);
    setPdfFile(null);
    setThumbFile(null);
    reset({
      title: note.title,
      description: note.description || '',
      category: note.category?._id || '',
      isFeatured: Boolean(note.isFeatured),
      isPublished: Boolean(note.isPublished),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    if (!editing && !pdfFile) {
      showToast({
        type: 'error',
        title: 'PDF required',
        message: 'Please attach a PDF file before uploading.',
      });
      return;
    }

    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('description', values.description);
    formData.append('category', values.category || '');
    formData.append('isFeatured', String(values.isFeatured));
    formData.append('isPublished', String(values.isPublished));
    if (pdfFile) formData.append('pdf', pdfFile);
    if (thumbFile) formData.append('thumbnail', thumbFile);

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing._id, formData });
        showToast({ type: 'success', title: 'Note updated' });
      } else {
        await createMutation.mutateAsync(formData);
        showToast({ type: 'success', title: 'PDF note uploaded' });
      }
      setModalOpen(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Upload failed', message: err?.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">
            Manage Notes &amp; PDFs
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Upload original PDF study guides stored persistently in Cloudinary.
          </p>
        </div>
        <Button variant="forest" size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          <span>Upload PDF Note</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-card">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search notes by title..."
          className="max-w-md"
        />
      </div>

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white shadow-card" />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No PDF notes uploaded yet"
          description="Upload original PDF study materials to share on the Notes page."
          action={
            <Button variant="forest" onClick={openCreate}>
              Upload First PDF
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50/70 text-xs font-bold uppercase tracking-wider text-charcoal-500">
                <tr>
                  <th className="px-5 py-3.5">Note</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Downloads</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {notes.map((note) => (
                  <tr key={note._id} className="hover:bg-cream-50/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-charcoal-900">{note.title}</p>
                      <p className="mt-0.5 text-xs text-charcoal-500">
                        {note.fileName} {note.fileSizeBytes ? `• ${formatFileSize(note.fileSizeBytes)}` : ''} •{' '}
                        {formatDate(note.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone="sage">{note.category?.name || 'Uncategorized'}</Badge>
                    </td>
                    <td className="px-5 py-4 text-charcoal-700">{note.downloadCount ?? 0}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await publishMutation.mutateAsync({
                                id: note._id,
                                isPublished: !note.isPublished,
                              });
                            } catch (err) {
                              showToast({ type: 'error', title: 'Update failed', message: err?.message });
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-cream-200 px-2.5 py-1 text-xs font-semibold"
                        >
                          {note.isPublished ? (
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
                              await featureMutation.mutateAsync({
                                id: note._id,
                                isFeatured: !note.isFeatured,
                              });
                            } catch (err) {
                              showToast({ type: 'error', title: 'Update failed', message: err?.message });
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                            note.isFeatured
                              ? 'border-gold-400 bg-gold-50 text-gold-600'
                              : 'border-cream-200 text-charcoal-500'
                          }`}
                        >
                          <Star className={`h-3.5 w-3.5 ${note.isFeatured ? 'fill-current' : ''}`} />
                          <span>Featured</span>
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {note.fileUrl && (
                          <a
                            href={note.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-2 text-charcoal-600 hover:bg-cream-100 hover:text-forest-800"
                            aria-label={`Open PDF ${note.title}`}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(note)}
                          className="rounded-lg p-2 text-charcoal-600 hover:bg-cream-100 hover:text-forest-800"
                          aria-label={`Edit ${note.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(note)}
                          className="rounded-lg p-2 text-charcoal-600 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${note.title}`}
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
        title={editing ? 'Edit PDF Note' : 'Upload PDF Note'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Note Title *
            </label>
            <input
              type="text"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('title')}
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Category
            </label>
            <select
              className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('category')}
            >
              <option value="">Uncategorized</option>
              {noteCategories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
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
              PDF File {editing ? '(Optional replacement)' : '*'} (Max 15 MB)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/50 px-3.5 py-3 text-xs font-medium text-charcoal-700 hover:border-forest-700">
              <Upload className="h-4 w-4 text-forest-800" />
              <span className="truncate">
                {pdfFile ? pdfFile.name : editing ? editing.fileName : 'Select PDF file...'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Optional Cover Thumbnail (JPEG/PNG/WebP)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/50 px-3.5 py-2.5 text-xs font-medium text-charcoal-700 hover:border-forest-700">
              <Upload className="h-4 w-4 text-forest-800" />
              <span className="truncate">
                {thumbFile ? thumbFile.name : 'Choose cover image (optional)...'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-forest-800"
                {...register('isPublished')}
              />
              <span>Publish note</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-gold-500"
                {...register('isFeatured')}
              />
              <span>Feature resource</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-cream-100 pt-4">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="forest" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Uploading...' : editing ? 'Save Changes' : 'Upload Note'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          try {
            await deleteMutation.mutateAsync(deleteTarget._id);
            showToast({ type: 'success', title: 'Note deleted' });
            setDeleteTarget(null);
          } catch (err) {
            showToast({ type: 'error', title: 'Delete failed', message: err?.message });
          }
        }}
        loading={deleteMutation.isPending}
        title="Delete Note"
        message={`Delete "${deleteTarget?.title}" and remove its PDF from cloud storage?`}
      />
    </div>
  );
}
