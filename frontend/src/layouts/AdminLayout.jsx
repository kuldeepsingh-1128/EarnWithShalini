import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Leaf,
  ListOrdered,
  LogOut,
  Mail,
  Menu,
  Settings,
  UserCog,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAdminDashboard } from '@/hooks/useAdminQueries';
import { useToast } from '@/context/ToastContext';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/videos', label: 'Manage Videos', icon: Video },
  { to: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
  { to: '/admin/lessons', label: 'Manage Lessons', icon: ListOrdered },
  { to: '/admin/notes', label: 'Manage Notes', icon: FileText },
  { to: '/admin/categories', label: 'Manage Categories', icon: FolderKanban },
  { to: '/admin/enquiries', label: 'Contact Enquiries', icon: Mail, showUnreadBadge: true },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/profile', label: 'Profile Settings', icon: UserCog },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const { data: dashboard } = useAdminDashboard();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const unreadEnquiries = dashboard?.totals?.unreadEnquiries || 0;

  const handleLogout = async () => {
    await logout();
    showToast({
      type: 'info',
      title: 'Signed out',
      message: 'You have been logged out securely.',
    });
    navigate('/admin/login', { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-forest-800 text-white shadow-sm'
        : 'text-charcoal-700 hover:bg-cream-100 hover:text-charcoal-900'
    }`;

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-20 items-center justify-between border-b border-cream-200 px-5">
        <Link to="/admin" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-gold-400">
            <Leaf className="h-5 w-5" />
          </span>
          <div>
            <span className="block font-display text-sm font-extrabold text-charcoal-900">
              Earn With Shalini
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-forest-700">
              Admin Console
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-charcoal-500 hover:bg-cream-100 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin sidebar" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.showUnreadBadge && unreadEnquiries > 0 && (
                <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[11px] font-bold text-white">
                  {unreadEnquiries}
                </span>
              )}
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </nav>

      <div className="border-t border-cream-200 p-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-xs font-semibold text-charcoal-700 transition hover:border-forest-700 hover:text-forest-800"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream-50 text-charcoal-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-cream-200 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-charcoal-900/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-cream-200 shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-cream-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cream-200 text-charcoal-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-widest text-forest-700">
              Content Management System
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-bold text-charcoal-900">{admin?.name || 'Admin'}</p>
              <p className="text-[11px] text-charcoal-500">{admin?.email}</p>
            </div>
            {admin?.avatarUrl ? (
              <img
                src={admin.avatarUrl}
                alt={admin.name}
                className="h-9 w-9 rounded-full border border-cream-200 object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-800 text-xs font-bold text-gold-400">
                {(admin?.name || 'S').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
