import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowDown,
  ArrowUp,
  FileText,
  ListOrdered,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminService } from '@/services/adminService';
import {
  useAdminCourses,
  useAdminLessons,
  useAdminMutation,
  useAdminVideos,
} from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatFileSize } from '@/utils/formatters';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmModal from '@/components/admin/ConfirmModal';

const lessonSchema = z.object({
  title: z.string().trim().min(3, 'Lesson title is required').max(160),
  summary: z.string().trim().max(1000).optional().default(''),
  content: z.string().trim().max(15000).optional().default(''),
  youtubeUrl: z.string().trim().optional().default(''),
  videoRef: z.string().optional().default(''),
  duration: z.string().trim().max(40).optional().default(''),
  isPublished: z.boolean().default(true),
  isPreview: z.boolean().default(true),
});

export default function AdminLessonsPage() {
  usePageMeta({ title: 'Manage Lessons' });

  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const { data: coursesData } = useAdminCourses({ page: 1, limit: 50 });
  const courses = coursesData?.items || [];

  const { data: videosData } = useAdminVideos({ page: 1, limit: 50 });
  const existingVideos = videosData?.items || [];

  const initialCourseId = searchParams.get('courseId') || '';
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId);

  useEffect(() => {
    if (!selectedCourseId && courses.length > 0) {
      setSelectedCourseId(courses[0]._id);
    }
  }, [courses, selectedCourseId]);

  const handleSelectCourse = (courseId) => {
    setSelectedCourseId(courseId);
    setSearchParams(courseId ? { courseId } : {});
  };

  const { data: lessons = [], isLoading } = useAdminLessons(selectedCourseId || undefined);

  const createMutation = useAdminMutation(adminService.createLesson);
  const updateMutation = useAdminMutation(({ id, payload }) =>
    adminService.updateLesson(id, payload)
  );
  const reorderMutation = useAdminMutation(adminService.reorderLessons);
  const addResourceMutation = useAdminMutation(({ lessonId, formData }) =>
    adminService.addLessonResource(lessonId, formData)
  );
  const removeResourceMutation = useAdminMutation(({ lessonId, resourceId }) =>
    adminService.removeLessonResource(lessonId, resourceId)
  );
  const deleteMutation = useAdminMutation(adminService.deleteLesson);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [resourceModalLesson, setResourceModalLesson] = useState(null);
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceFile, setResourceFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      title: '',
      summary: '',
      content: '',
      youtubeUrl: '',
      videoRef: '',
      duration: '',
      isPublished: true,
      isPreview: true,
    },
  });

  const openCreate = () => {
    setEditing(null);
    reset({
      title: '',
      summary: '',
      content: '',
      youtubeUrl: '',
      videoRef: '',
      duration: '',
      isPublished: true,
      isPreview: true,
    });
    setModalOpen(true);
  };

  const openEdit = (lesson) => {
    setEditing(lesson);
    reset({
      title: lesson.title,
      summary: lesson.summary || '',
      content: lesson.content || '',
      youtubeUrl: lesson.youtubeUrl || '',
      videoRef: lesson.videoRef || '',
      duration: lesson.duration || '',
      isPublished: Boolean(lesson.isPublished),
      isPreview: Boolean(lesson.isPreview),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    if (!selectedCourseId) return;
    try {
      const payload = {
        ...values,
        videoRef: values.videoRef || null,
      };
      if (editing) {
        await updateMutation.mutateAsync({ id: editing._id, payload });
        showToast({ type: 'success', title: 'Lesson updated' });
      } else {
        await createMutation.mutateAsync({ ...payload, course: selectedCourseId });
        showToast({ type: 'success', title: 'Lesson added' });
      }
      setModalOpen(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Save failed', message: err?.message });
    }
  };

  const moveLesson = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= lessons.length) return;
    const reordered = [...lessons];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    try {
      await reorderMutation.mutateAsync({
        courseId: selectedCourseId,
        orderedIds: reordered.map((l) => l._id),
      });
      showToast({ type: 'success', title: 'Lesson order updated' });
    } catch (err) {
      showToast({ type: 'error', title: 'Reorder failed', message: err?.message });
    }
  };

  const handleUploadResource = async (e) => {
    e.preventDefault();
    if (!resourceModalLesson || !resourceFile) return;

    const formData = new FormData();
    formData.append('title', resourceTitle.trim() || resourceFile.name);
    formData.append('resource', resourceFile);

    try {
      const updated = await addResourceMutation.mutateAsync({
        lessonId: resourceModalLesson._id,
        formData,
      });
      setResourceModalLesson(updated);
      setResourceTitle('');
      setResourceFile(null);
      showToast({ type: 'success', title: 'PDF resource attached' });
    } catch (err) {
      showToast({ type: 'error', title: 'Upload failed', message: err?.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Manage Lessons</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Add, reorder, attach YouTube videos, and upload downloadable PDFs per course.
          </p>
        </div>

        <Button
          variant="forest"
          size="md"
          onClick={openCreate}
          disabled={!selectedCourseId}
        >
          <Plus className="h-4 w-4" />
          <span>Add Lesson</span>
        </Button>
      </div>

      {/* Course Selector */}
      <div className="flex flex-col gap-3 rounded-2xl border border-cream-200 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <label
          htmlFor="lesson-course-select"
          className="text-xs font-bold uppercase tracking-wider text-charcoal-700"
        >
          Select Course:
        </label>
        <select
          id="lesson-course-select"
          value={selectedCourseId}
          onChange={(e) => handleSelectCourse(e.target.value)}
          className="w-full rounded-xl border border-cream-200 bg-cream-50/50 px-4 py-2.5 text-sm font-semibold text-charcoal-900 focus:border-forest-700 focus:outline-none sm:max-w-md"
        >
          {courses.length === 0 && <option value="">No courses available yet</option>}
          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.title}
            </option>
          ))}
        </select>
      </div>

      {!selectedCourseId ? (
        <EmptyState
          icon={ListOrdered}
          title="Select or create a course first"
          description="Create a course in Manage Courses before adding lessons."
        />
      ) : isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white shadow-card" />
      ) : lessons.length === 0 ? (
        <EmptyState
          icon={ListOrdered}
          title="No lessons in this course"
          description="Add the first lesson with a YouTube video and optional PDF study resources."
          action={
            <Button variant="forest" onClick={openCreate}>
              Add First Lesson
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson, idx) => (
            <div
              key={lesson._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-800 text-xs font-bold text-white">
                  {lesson.order}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-charcoal-900">
                      {lesson.title}
                    </h3>
                    <Badge tone={lesson.isPublished ? 'forest' : 'cream'}>
                      {lesson.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  {lesson.summary && (
                    <p className="mt-1 line-clamp-1 text-xs text-charcoal-500">
                      {lesson.summary}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-charcoal-500">
                    {lesson.youtubeVideoId && <span>YouTube Video: {lesson.youtubeVideoId}</span>}
                    {lesson.duration && <span>• {lesson.duration}</span>}
                    <span>• {lesson.resources?.length || 0} PDF resource(s)</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveLesson(idx, -1)}
                  disabled={idx === 0 || reorderMutation.isPending}
                  title="Move up"
                  className="rounded-lg border border-cream-200 p-2 text-charcoal-600 transition hover:border-forest-700 disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveLesson(idx, 1)}
                  disabled={idx === lessons.length - 1 || reorderMutation.isPending}
                  title="Move down"
                  className="rounded-lg border border-cream-200 p-2 text-charcoal-600 transition hover:border-forest-700 disabled:opacity-40"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setResourceModalLesson(lesson)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cream-200 px-3 py-2 text-xs font-semibold text-forest-800 hover:border-forest-700 hover:bg-forest-50"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>PDFs ({lesson.resources?.length || 0})</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(lesson)}
                  className="rounded-lg p-2 text-charcoal-600 hover:bg-cream-100 hover:text-forest-800"
                  aria-label={`Edit ${lesson.title}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(lesson)}
                  className="rounded-lg p-2 text-charcoal-600 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Delete ${lesson.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lesson Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Lesson' : 'Add Lesson'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Lesson Title *
            </label>
            <input
              type="text"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('title')}
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Link Existing Video (Optional)
              </label>
              <select
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('videoRef', {
                  onChange: (e) => {
                    const selected = existingVideos.find((v) => v._id === e.target.value);
                    if (selected) {
                      setValue('youtubeUrl', selected.youtubeUrl);
                    }
                  },
                })}
              >
                <option value="">Manual YouTube URL</option>
                {existingVideos.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Duration (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 15 min"
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('duration')}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              YouTube Video URL (Optional)
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('youtubeUrl')}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Short Summary
            </label>
            <input
              type="text"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('summary')}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Lesson Text / Key Notes
            </label>
            <textarea
              rows={5}
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('content')}
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded accent-forest-800"
              {...register('isPublished')}
            />
            <span>Published in course curriculum</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-cream-100 pt-4">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="forest" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editing ? 'Save Lesson' : 'Add Lesson'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lesson PDF Resources Modal */}
      <Modal
        isOpen={Boolean(resourceModalLesson)}
        onClose={() => {
          setResourceModalLesson(null);
          setResourceTitle('');
          setResourceFile(null);
        }}
        title={`Attached PDFs — ${resourceModalLesson?.title || ''}`}
        maxWidth="max-w-lg"
      >
        <div className="space-y-5">
          {resourceModalLesson?.resources?.length > 0 ? (
            <div className="space-y-2">
              {resourceModalLesson.resources.map((res) => (
                <div
                  key={res._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50/70 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-forest-800" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-charcoal-900">{res.title}</p>
                      {res.fileSizeBytes > 0 && (
                        <p className="text-xs text-charcoal-500">
                          {formatFileSize(res.fileSizeBytes)}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const updated = await removeResourceMutation.mutateAsync({
                          lessonId: resourceModalLesson._id,
                          resourceId: res._id,
                        });
                        setResourceModalLesson(updated);
                        showToast({ type: 'success', title: 'Resource removed' });
                      } catch (err) {
                        showToast({ type: 'error', title: 'Remove failed', message: err?.message });
                      }
                    }}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    aria-label={`Remove ${res.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-charcoal-500">No PDF resources attached to this lesson yet.</p>
          )}

          <form onSubmit={handleUploadResource} className="space-y-3 border-t border-cream-200 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-charcoal-700">
              Attach New PDF Resource
            </p>
            <input
              type="text"
              value={resourceTitle}
              onChange={(e) => setResourceTitle(e.target.value)}
              placeholder="Resource title (e.g. Lesson Worksheet)"
              className="w-full rounded-xl border border-cream-200 px-3.5 py-2 text-sm focus:border-forest-700 focus:outline-none"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/50 px-3.5 py-3 text-xs font-medium text-charcoal-700 hover:border-forest-700">
              <Upload className="h-4 w-4 text-forest-800" />
              <span className="truncate">
                {resourceFile ? resourceFile.name : 'Choose PDF file (max 15 MB)...'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setResourceFile(e.target.files?.[0] || null)}
              />
            </label>
            <Button
              type="submit"
              variant="forest"
              size="sm"
              disabled={!resourceFile || addResourceMutation.isPending}
            >
              {addResourceMutation.isPending ? 'Uploading PDF...' : 'Attach PDF'}
            </Button>
          </form>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          try {
            await deleteMutation.mutateAsync(deleteTarget._id);
            showToast({ type: 'success', title: 'Lesson deleted' });
            setDeleteTarget(null);
          } catch (err) {
            showToast({ type: 'error', title: 'Delete failed', message: err?.message });
          }
        }}
        loading={deleteMutation.isPending}
        title="Delete Lesson"
        message={`Delete lesson "${deleteTarget?.title}" and its attached PDF files?`}
      />
    </div>
  );
}
