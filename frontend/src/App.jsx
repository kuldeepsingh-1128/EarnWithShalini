import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import PublicLayout from '@/layouts/PublicLayout';
import AdminLayout from '@/layouts/AdminLayout';
import ProtectedRoute from '@/components/admin/ProtectedRoute';
import ScrollToTop from '@/components/layout/ScrollToTop';

const HomePage = lazy(() => import('@/pages/public/HomePage'));
const AboutPage = lazy(() => import('@/pages/public/AboutPage'));
const VideosPage = lazy(() => import('@/pages/public/VideosPage'));
const CoursesPage = lazy(() => import('@/pages/public/CoursesPage'));
const CourseDetailsPage = lazy(() => import('@/pages/public/CourseDetailsPage'));
const NotesPage = lazy(() => import('@/pages/public/NotesPage'));
const ContactPage = lazy(() => import('@/pages/public/ContactPage'));
const LegalPage = lazy(() => import('@/pages/public/LegalPage'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'));

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminVideosPage = lazy(() => import('@/pages/admin/AdminVideosPage'));
const AdminCoursesPage = lazy(() => import('@/pages/admin/AdminCoursesPage'));
const AdminLessonsPage = lazy(() => import('@/pages/admin/AdminLessonsPage'));
const AdminNotesPage = lazy(() => import('@/pages/admin/AdminNotesPage'));
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'));
const AdminEnquiriesPage = lazy(() => import('@/pages/admin/AdminEnquiriesPage'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'));
const AdminProfilePage = lazy(() => import('@/pages/admin/AdminProfilePage'));

function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-8 w-48 animate-pulse rounded-full bg-cream-200" />
      <div className="mt-6 h-64 animate-pulse rounded-3xl bg-white shadow-card" />
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ScrollToTop />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:slug" element={<CourseDetailsPage />} />
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
              <Route path="/disclaimer" element={<LegalPage type="disclaimer" />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="videos" element={<AdminVideosPage />} />
                <Route path="courses" element={<AdminCoursesPage />} />
                <Route path="lessons" element={<AdminLessonsPage />} />
                <Route path="notes" element={<AdminNotesPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="enquiries" element={<AdminEnquiriesPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
                <Route path="profile" element={<AdminProfilePage />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
