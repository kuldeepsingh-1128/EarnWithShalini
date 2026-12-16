import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  BookOpen,
  Eye,
  EyeOff,
  ListOrdered,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminService } from '@/services/adminService';
import {
  useAdminCategories,
  useAdminCourses,
  useAdminMutation,
} from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import SearchInput from '@/components/ui/SearchInput';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmModal from '@/components/admin/ConfirmModal';

const courseSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  shortDescription: z.string().trim().max(350).optional().default(''),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  category: z.string().optional().default(''),
  instructor: z.string().trim().max(100).default('Shalini Shekhawat'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'All Levels']),
  duration: z.string().trim().max(60).optional().default(''),
  objectivesText: z.string().trim().optional().default(''),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
});

export default function AdminCoursesPage() {
  usePageMeta({ title: 'Manage Courses' });

  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: categories = [] } = useAdminCategories();
  const courseCategories = useMemo(
    () => categories.filter((c) => c.scope === 'all' || c.scope === 'course'),
    [categories]
  );

  const { data, isLoading } = useAdminCourses({
    q: search.trim() || undefined,
    page,
    limit: 10,
  });
  const courses = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  const createMutation = useAdminMutation(adminService.createCourse);
  const updateMutation = useAdminMutation(({ id, formData }) =>
    adminService.updateCourse(id, formData)
  );
  const publishMutation = useAdminMutation(({ id, isPublished }) =>
    adminService.toggleCoursePublish(id, isPublished)
  );
  const deleteMutation = useAdminMutation(adminService.deleteCourse);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: '',
      shortDescription: '',
      description: '',
      category: '',
      instructor: 'Shalini Shekhawat',
      level: 'Beginner',
      duration: '',
      objectivesText: '',
      isFeatured: false,
      isPublished: false,
    },
  });

  const openCreate = () => {
    setEditing(null);
    setThumbnailFile(null);
    reset({
      title: '',
      shortDescription: '',
      description: '',
      category: '',
      instructor: 'Shalini Shekhawat',
      level: 'Beginner',
      duration: '',
      objectivesText: '',
      isFeatured: false,
      isPublished: false,
    });
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditing(course);
    setThumbnailFile(null);
    reset({
      title: course.title,
      shortDescription: course.shortDescription || '',
      description: course.description || '',
      category: course.category?._id || '',
      instructor: course.instructor || 'Shalini Shekhawat',
      level: course.level || 'Beginner',
      duration: course.duration || '',
      objectivesText: (course.learningObjectives || []).join('\n'),
      isFeatured: Boolean(course.isFeatured),
      isPublished: Boolean(course.isPublished),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('shortDescription', values.shortDescription);
    formData.append('description', values.description);
    formData.append('category', values.category || '');
    formData.append('instructor', values.instructor);
    formData.append('level', values.level);
    formData.append('duration', values.duration);
    formData.append('accessType', 'free');
    formData.append('price', '0');
    formData.append('isFeatured', String(values.isFeatured));
    formData.append('isPublished', String(values.isPublished));

    const objectives = values.objectivesText
      ? values.objectivesText
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
      : [];
    formData.append('learningObjectives', JSON.stringify(objectives));

    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    }

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing._id, formData });
        showToast({ type: 'success', title: 'Course updated' });
      } else {
        await createMutation.mutateAsync(formData);
        showToast({ type: 'success', title: 'Course created' });
      }
      setModalOpen(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Save failed', message: err?.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Manage Courses</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Create structured courses, upload cover thumbnails, and attach lessons.
          </p>
        </div>
        <Button variant="forest" size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          <span>Create Course</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-card">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search courses by title..."
          className="max-w-md"
        />
      </div>

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white shadow-card" />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses created yet"
          description="Create your first structured course and then add lessons to it."
          action={
            <Button variant="forest" onClick={openCreate}>
              Create First Course
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50/70 text-xs font-bold uppercase tracking-wider text-charcoal-500">
                <tr>
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Category / Level</th>
                  <th className="px-5 py-3.5">Lessons</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {courses.map((course) => (
                  <tr key={course._id} className="hover:bg-cream-50/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-forest-800">
                          {course.thumbnailUrl ? (
                            <img
                              src={course.thumbnailUrl}
                              alt={course.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gold-400">
                              <BookOpen className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <p className="truncate font-semibold text-charcoal-900">{course.title}</p>
                          <p className="truncate text-xs text-charcoal-500">
                            {course.instructor || 'Shalini Shekhawat'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone="sage">{course.category?.name || 'General'}</Badge>
                        <Badge tone="cream">{course.level}</Badge>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        to={`/admin/lessons?courseId=${course._id}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-cream-200 px-3 py-1 text-xs font-semibold text-forest-800 transition hover:border-forest-700 hover:bg-forest-50"
                      >
                        <ListOrdered className="h-3.5 w-3.5" />
                        <span>{course.lessonCount || 0} Lessons</span>
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await publishMutation.mutateAsync({
                              id: course._id,
                              isPublished: !course.isPublished,
                            });
                          } catch (err) {
                            showToast({ type: 'error', title: 'Update failed', message: err?.message });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-cream-200 px-3 py-1 text-xs font-semibold transition hover:border-forest-700"
                      >
                        {course.isPublished ? (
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
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(course)}
                          className="rounded-lg p-2 text-charcoal-600 hover:bg-cream-100 hover:text-forest-800"
                          aria-label={`Edit ${course.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(course)}
                          className="rounded-lg p-2 text-charcoal-600 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${course.title}`}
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
        title={editing ? 'Edit Course' : 'Create Course'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Course Title *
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
                {courseCategories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Level
              </label>
              <select
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('level')}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="All Levels">All Levels</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Duration (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 3 Hours"
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('duration')}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Instructor
              </label>
              <input
                type="text"
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('instructor')}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Course Thumbnail (JPEG/PNG/WebP)
              </label>
              <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/50 px-3.5 py-2 text-xs font-medium text-charcoal-700 hover:border-forest-700">
                <Upload className="h-4 w-4 text-forest-800" />
                <span className="truncate">
                  {thumbnailFile ? thumbnailFile.name : editing?.thumbnailUrl ? 'Replace image...' : 'Choose image...'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Short Summary
            </label>
            <input
              type="text"
              placeholder="Brief 1-2 sentence card overview"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('shortDescription')}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Full Course Introduction *
            </label>
            <textarea
              rows={3}
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Learning Objectives (One per line)
            </label>
            <textarea
              rows={3}
              placeholder="Understand key principles&#10;Build structured communication habits"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('objectivesText')}
            />
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream-50 px-4 py-2.5 text-xs text-charcoal-600">
            <strong>Access Tier:</strong> Free Access (Paid course checkout remains disabled until a
            payment provider is approved).
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm font-medium text-charcoal-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-forest-800"
                {...register('isPublished')}
              />
              <span>Publish course</span>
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
              {isSubmitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Course'}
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
            showToast({ type: 'success', title: 'Course deleted' });
            setDeleteTarget(null);
          } catch (err) {
            showToast({ type: 'error', title: 'Delete failed', message: err?.message });
          }
        }}
        loading={deleteMutation.isPending}
        title="Delete Course"
        message={`Delete "${deleteTarget?.title}" and all of its lessons and attached files?`}
      />
    </div>
  );
}
