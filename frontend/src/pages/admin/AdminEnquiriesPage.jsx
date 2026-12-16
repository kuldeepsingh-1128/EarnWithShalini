import { useState } from 'react';
import { Eye, Mail, Trash2 } from 'lucide-react';
import { adminService } from '@/services/adminService';
import { useAdminEnquiries, useAdminMutation } from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatDate } from '@/utils/formatters';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import SearchInput from '@/components/ui/SearchInput';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmModal from '@/components/admin/ConfirmModal';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'read', label: 'Read' },
  { value: 'replied', label: 'Replied' },
  { value: 'archived', label: 'Archived' },
];

const STATUS_TONES = {
  new: 'gold',
  read: 'sage',
  replied: 'forest',
  archived: 'cream',
};

export default function AdminEnquiriesPage() {
  usePageMeta({ title: 'Contact Enquiries' });

  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [activeEnquiry, setActiveEnquiry] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('read');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useAdminEnquiries({
    status: statusFilter !== 'all' ? statusFilter : undefined,
    q: search.trim() || undefined,
    page,
    limit: 12,
  });

  const enquiries = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  const updateMutation = useAdminMutation(({ id, payload }) =>
    adminService.updateEnquiry(id, payload)
  );
  const deleteMutation = useAdminMutation(adminService.deleteEnquiry);

  const openEnquiry = async (enquiry) => {
    setActiveEnquiry(enquiry);
    setNotesDraft(enquiry.adminNotes || '');
    const nextStatus = enquiry.status === 'new' ? 'read' : enquiry.status;
    setStatusDraft(nextStatus);

    if (enquiry.status === 'new') {
      try {
        await updateMutation.mutateAsync({
          id: enquiry._id,
          payload: { status: 'read' },
        });
      } catch {
        // Non-fatal auto-read toggle
      }
    }
  };

  const handleSaveEnquiry = async (e) => {
    e.preventDefault();
    if (!activeEnquiry) return;
    try {
      await updateMutation.mutateAsync({
        id: activeEnquiry._id,
        payload: { status: statusDraft, adminNotes: notesDraft },
      });
      showToast({ type: 'success', title: 'Enquiry updated' });
      setActiveEnquiry(null);
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: err?.message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-charcoal-900">Contact Enquiries</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          Review visitor messages, update follow-up status, and track internal notes.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by sender name, email, or subject..."
            className="w-full sm:max-w-sm"
          />

          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab.value
                    ? 'bg-forest-800 text-white'
                    : 'border border-cream-200 bg-cream-50 text-charcoal-700 hover:border-forest-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white shadow-card" />
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No enquiries found"
          description="Messages sent through the public Contact page will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50/70 text-xs font-bold uppercase tracking-wider text-charcoal-500">
                <tr>
                  <th className="px-5 py-3.5">Sender</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Received</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {enquiries.map((enq) => (
                  <tr key={enq._id} className="hover:bg-cream-50/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-charcoal-900">{enq.name}</p>
                      <p className="text-xs text-charcoal-500">{enq.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="max-w-xs truncate font-medium text-charcoal-800">
                        {enq.subject}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-charcoal-500">
                      {formatDate(enq.createdAt)}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      <Badge tone={STATUS_TONES[enq.status] || 'cream'}>{enq.status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEnquiry(enq)}
                          className="inline-flex items-center gap-1 rounded-lg border border-cream-200 px-2.5 py-1.5 text-xs font-semibold text-forest-800 hover:border-forest-700 hover:bg-forest-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(enq)}
                          className="rounded-lg p-2 text-charcoal-600 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete enquiry from ${enq.name}`}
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
        isOpen={Boolean(activeEnquiry)}
        onClose={() => setActiveEnquiry(null)}
        title={activeEnquiry?.subject || 'Enquiry Details'}
        maxWidth="max-w-xl"
      >
        {activeEnquiry && (
          <form onSubmit={handleSaveEnquiry} className="space-y-4">
            <div className="rounded-2xl bg-cream-50 p-4 text-sm">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <p>
                  <strong className="text-charcoal-700">From:</strong> {activeEnquiry.name}
                </p>
                <p>
                  <strong className="text-charcoal-700">Email:</strong> {activeEnquiry.email}
                </p>
                {activeEnquiry.phone && (
                  <p>
                    <strong className="text-charcoal-700">Phone:</strong> {activeEnquiry.phone}
                  </p>
                )}
                <p>
                  <strong className="text-charcoal-700">Date:</strong>{' '}
                  {formatDate(activeEnquiry.createdAt)}
                </p>
              </div>
              <div className="mt-4 border-t border-cream-200 pt-3 whitespace-pre-line text-charcoal-800">
                {activeEnquiry.message}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Status
              </label>
              <select
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              >
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Internal Notes
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Private follow-up notes..."
                className="mt-1.5 w-full rounded-xl border border-cream-200 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-cream-100 pt-4">
              <Button variant="outline" size="sm" onClick={() => setActiveEnquiry(null)}>
                Close
              </Button>
              <Button type="submit" variant="forest" size="sm" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving...' : 'Update Enquiry'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          try {
            await deleteMutation.mutateAsync(deleteTarget._id);
            showToast({ type: 'success', title: 'Enquiry deleted' });
            setDeleteTarget(null);
          } catch (err) {
            showToast({ type: 'error', title: 'Delete failed', message: err?.message });
          }
        }}
        loading={deleteMutation.isPending}
        title="Delete Enquiry"
        message={`Delete message from "${deleteTarget?.name}"?`}
      />
    </div>
  );
}
