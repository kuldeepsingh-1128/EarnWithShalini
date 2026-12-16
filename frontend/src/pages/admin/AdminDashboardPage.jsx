import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderKanban,
  ListOrdered,
  Mail,
  Video,
} from 'lucide-react';
import { useAdminDashboard } from '@/hooks/useAdminQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatDate } from '@/utils/formatters';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function AdminDashboardPage() {
  usePageMeta({ title: 'Admin Dashboard' });

  const { data, isLoading, isError, refetch } = useAdminDashboard();

  const totals = data?.totals || {
    videos: 0,
    publishedVideos: 0,
    courses: 0,
    publishedCourses: 0,
    lessons: 0,
    notes: 0,
    publishedNotes: 0,
    categories: 0,
    enquiries: 0,
    unreadEnquiries: 0,
  };
  const recent = data?.recent || {
    videos: [],
    courses: [],
    notes: [],
    enquiries: [],
  };

  const statCards = [
    {
      label: 'Total Videos',
      value: totals.videos,
      sub: `${totals.publishedVideos} published`,
      icon: Video,
      to: '/admin/videos',
      tone: 'bg-forest-50 text-forest-800',
    },
    {
      label: 'Total Courses',
      value: totals.courses,
      sub: `${totals.publishedCourses} published • ${totals.lessons} lessons`,
      icon: BookOpen,
      to: '/admin/courses',
      tone: 'bg-gold-50 text-gold-600',
    },
    {
      label: 'Total Notes',
      value: totals.notes,
      sub: `${totals.publishedNotes} published`,
      icon: FileText,
      to: '/admin/notes',
      tone: 'bg-sage-50 text-sage-600',
    },
    {
      label: 'Contact Enquiries',
      value: totals.enquiries,
      sub: `${totals.unreadEnquiries} unread`,
      icon: Mail,
      to: '/admin/enquiries',
      tone: 'bg-cream-100 text-charcoal-900',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900 sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Live summary of videos, courses, study notes, categories, and visitor enquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button to="/admin/videos" variant="forest" size="sm">
            + Add Video
          </Button>
          <Button to="/admin/courses" variant="gold" size="sm">
            + Add Course
          </Button>
          <Button to="/admin/notes" variant="outline" size="sm">
            + Upload Note
          </Button>
        </div>
      </div>

      {isError && (
        <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <span>Unable to load live dashboard metrics. Check backend API &amp; database connection.</span>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            Retry
          </Button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl border border-cream-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  {card.label}
                </span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-charcoal-900">
                {isLoading ? '—' : card.value}
              </p>
              <div className="mt-2 flex items-center justify-between text-xs text-charcoal-500">
                <span>{card.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Taxonomy Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          to="/admin/lessons"
          className="flex items-center justify-between rounded-2xl border border-cream-200 bg-white px-5 py-4 shadow-card transition hover:border-forest-700"
        >
          <div className="flex items-center gap-3">
            <ListOrdered className="h-5 w-5 text-forest-800" />
            <div>
              <p className="text-sm font-bold text-charcoal-900">Course Lessons</p>
              <p className="text-xs text-charcoal-500">{totals.lessons} lessons across courses</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-charcoal-500" />
        </Link>

        <Link
          to="/admin/categories"
          className="flex items-center justify-between rounded-2xl border border-cream-200 bg-white px-5 py-4 shadow-card transition hover:border-forest-700"
        >
          <div className="flex items-center gap-3">
            <FolderKanban className="h-5 w-5 text-gold-600" />
            <div>
              <p className="text-sm font-bold text-charcoal-900">Content Categories</p>
              <p className="text-xs text-charcoal-500">{totals.categories} active/archived categories</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-charcoal-500" />
        </Link>
      </div>

      {/* Recent Content Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-charcoal-900">Recent Videos</h2>
            <Link to="/admin/videos" className="text-xs font-semibold text-forest-800 hover:underline">
              Manage All
            </Link>
          </div>
          {recent.videos.length === 0 ? (
            <p className="mt-4 text-sm text-charcoal-500">No videos added yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-cream-100">
              {recent.videos.map((v) => (
                <li key={v._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="truncate font-medium text-charcoal-900">{v.title}</span>
                  <Badge tone={v.isPublished ? 'forest' : 'cream'}>
                    {v.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-charcoal-900">Recent Courses</h2>
            <Link to="/admin/courses" className="text-xs font-semibold text-forest-800 hover:underline">
              Manage All
            </Link>
          </div>
          {recent.courses.length === 0 ? (
            <p className="mt-4 text-sm text-charcoal-500">No courses created yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-cream-100">
              {recent.courses.map((c) => (
                <li key={c._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-charcoal-900">{c.title}</p>
                    <p className="text-xs text-charcoal-500">{c.lessonCount || 0} lessons</p>
                  </div>
                  <Badge tone={c.isPublished ? 'forest' : 'cream'}>
                    {c.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-charcoal-900">Recent PDF Notes</h2>
            <Link to="/admin/notes" className="text-xs font-semibold text-forest-800 hover:underline">
              Manage All
            </Link>
          </div>
          {recent.notes.length === 0 ? (
            <p className="mt-4 text-sm text-charcoal-500">No PDF notes uploaded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-cream-100">
              {recent.notes.map((n) => (
                <li key={n._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-charcoal-900">{n.title}</p>
                    <p className="text-xs text-charcoal-500">{n.downloadCount || 0} downloads</p>
                  </div>
                  <Badge tone={n.isPublished ? 'forest' : 'cream'}>
                    {n.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-charcoal-900">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs font-semibold text-forest-800 hover:underline">
              View Inbox
            </Link>
          </div>
          {recent.enquiries.length === 0 ? (
            <p className="mt-4 text-sm text-charcoal-500">No contact enquiries yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-cream-100">
              {recent.enquiries.map((e) => (
                <li key={e._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-charcoal-900">{e.subject}</p>
                    <p className="text-xs text-charcoal-500">
                      {e.name} • {formatDate(e.createdAt)}
                    </p>
                  </div>
                  <Badge tone={e.status === 'new' ? 'gold' : 'cream'}>{e.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
