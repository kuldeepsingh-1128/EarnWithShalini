import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Eye, EyeOff, Leaf, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import Button from '@/components/ui/Button';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export default function AdminLoginPage() {
  usePageMeta({ title: 'Admin Login' });

  const { isAuthenticated, isLoading, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || '/admin';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (!isLoading && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const onSubmit = async (values) => {
    try {
      await login(values);
      showToast({
        type: 'success',
        title: 'Welcome back',
        message: 'Signed in to Earn With Shalini Admin.',
      });
      navigate(from, { replace: true });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Sign in failed',
        message: err?.message || 'Invalid credentials.',
      });
    }
  };

  return (
    <main className="flex min-h-screen flex-col justify-center bg-cream-50 px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-gold-400 shadow-sm">
              <Leaf className="h-6 w-6" />
            </span>
            <span className="font-display text-2xl font-extrabold text-charcoal-900">
              Earn With Shalini
            </span>
          </Link>
        </div>

        <div className="rounded-3xl border border-cream-200 bg-white p-7 shadow-card sm:p-9">
          <div className="flex items-center gap-2.5 text-forest-800">
            <Lock className="h-5 w-5" />
            <h1 className="font-display text-xl font-bold text-charcoal-900">
              Admin Sign In
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-charcoal-500">
            Sign in with your authorized administrator credentials to manage videos, courses,
            notes, and website settings.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@example.com"
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50/50 px-4 py-3 text-sm text-charcoal-900 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-cream-200 bg-cream-50/50 py-3 pl-4 pr-11 text-sm text-charcoal-900 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-charcoal-500 hover:bg-cream-100"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              variant="forest"
              size="lg"
              disabled={isSubmitting}
              className="mt-2 w-full"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}
            </Button>
          </form>

          <div className="mt-6 border-t border-cream-100 pt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-500 transition hover:text-forest-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
