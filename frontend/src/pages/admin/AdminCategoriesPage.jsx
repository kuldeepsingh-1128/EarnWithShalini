import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { adminService } from '@/services/adminService';
import { useAdminCategories, useAdminMutation } from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmModal from '@/components/admin/ConfirmModal';

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  description: z.string().trim().max(300).optional().default(''),
  scope: z.enum(['all', 'video', 'course', 'note']),
  order: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export default function AdminCategoriesPage() {
  usePageMeta({ title: 'Manage Categories' });

  const { showToast } = useToast();
  const { data: categories = [], isLoading } = useAdminCategories();

  const createMutation = useAdminMutation(adminService.createCategory);
  const updateMutation = useAdminMutation(({ id, payload }) =>
    adminService.updateCategory(id, payload)
  );
  const deleteMutation = useAdminMutation(adminService.deleteCategory);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', scope: 'all', order: 0, isActive: true },
  });

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', description: '', scope: 'all', order: categories.length, isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    reset({
      name: cat.name,
      description: cat.description || '',
      scope: cat.scope || 'all',
      order: cat.order ?? 0,
      isActive: Boolean(cat.isActive),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing._id, payload: values });
        showToast({ type: 'success', title: 'Category updated' });
      } else {
        await createMutation.mutateAsync(values);
        showToast({ type: 'success', title: 'Category created' });
      }
      setModalOpen(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Save failed', message: err?.message });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget._id);
      showToast({ type: 'success', title: 'Category deleted' });
      setDeleteTarget(null);
    } catch (err) {
      showToast({ type: 'error', title: 'Cannot delete', message: err?.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">
            Manage Categories
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Organize videos, courses, and PDF notes into clear learning topics.
          </p>
        </div>
        <Button onClick={openCreate} variant="forest" size="md">
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </Button>
      </div>

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white shadow-card" />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories yet"
          description="Create categories to group your videos, courses, and study notes."
          action={
            <Button onClick={openCreate} variant="forest">
              Create First Category
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50/70 text-xs font-bold uppercase tracking-wider text-charcoal-500">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Scope</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-cream-50/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-charcoal-900">{cat.name}</p>
                      {cat.description && (
                        <p className="mt-0.5 text-xs text-charcoal-500">{cat.description}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      <Badge tone="sage">{cat.scope}</Badge>
                    </td>
                    <td className="px-5 py-4 text-charcoal-700">{cat.order ?? 0}</td>
                    <td className="px-5 py-4">
                      <Badge tone={cat.isActive ? 'forest' : 'cream'}>
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="rounded-lg p-2 text-charcoal-600 transition hover:bg-cream-100 hover:text-forest-800"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          aria-label={`Delete ${cat.name}`}
                          className="rounded-lg p-2 text-charcoal-600 transition hover:bg-red-50 hover:text-red-600"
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

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add New Category'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Category Name *
            </label>
            <input
              type="text"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Applies To
              </label>
              <select
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('scope')}
              >
                <option value="all">All Content</option>
                <option value="video">Videos Only</option>
                <option value="course">Courses Only</option>
                <option value="note">Notes Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                {...register('order')}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Description
            </label>
            <textarea
              rows={2}
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...register('description')}
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-charcoal-700">
            <input type="checkbox" className="h-4 w-4 rounded accent-forest-800" {...register('isActive')} />
            <span>Active on public filters</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-cream-100 pt-4">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="forest" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleteMutation.isPending}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories assigned to existing videos, courses, or notes cannot be deleted until reassigned.`}
      />
    </div>
  );
}
