import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, Save, Upload, UserCog } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { adminService } from '@/services/adminService';
import { useToast } from '@/context/ToastContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import Button from '@/components/ui/Button';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match',
    path: ['confirmPassword'],
  });

export default function AdminProfilePage() {
  usePageMeta({ title: 'Profile Settings' });

  const { admin, setAdmin } = useAuth();
  const { showToast } = useToast();
  const [avatarFile, setAvatarFile] = useState(null);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: profileSaving },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: admin?.name || '', email: admin?.email || '' },
  });

  useEffect(() => {
    if (admin) {
      resetProfile({ name: admin.name, email: admin.email });
    }
  }, [admin, resetProfile]);

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: passwordSaving },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onProfileSave = async (values) => {
    const fd = new FormData();
    fd.append('name', values.name);
    fd.append('email', values.email);
    if (avatarFile) fd.append('avatar', avatarFile);

    try {
      const updated = await adminService.updateProfile(fd);
      setAdmin(updated);
      setAvatarFile(null);
      showToast({ type: 'success', title: 'Profile updated' });
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: err?.message });
    }
  };

  const onPasswordSave = async (values) => {
    try {
      await adminService.updatePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      resetPassword();
      showToast({ type: 'success', title: 'Password changed successfully' });
    } catch (err) {
      showToast({ type: 'error', title: 'Password change failed', message: err?.message });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-charcoal-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          Manage your administrator account details and password.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <form
          onSubmit={handleProfileSubmit(onProfileSave)}
          className="space-y-4 rounded-3xl border border-cream-200 bg-white p-6 shadow-card sm:p-7"
        >
          <div className="flex items-center gap-2.5 text-forest-800">
            <UserCog className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-charcoal-900">
              Account Information
            </h2>
          </div>

          <div className="flex items-center gap-4 pt-2">
            {admin?.avatarUrl ? (
              <img
                src={admin.avatarUrl}
                alt={admin.name}
                className="h-14 w-14 rounded-full border border-cream-200 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-800 font-display text-lg font-bold text-gold-400">
                {(admin?.name || 'S').slice(0, 1).toUpperCase()}
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/50 px-4 py-2 text-xs font-semibold text-charcoal-700 hover:border-forest-700">
              <Upload className="h-4 w-4 text-forest-800" />
              <span>{avatarFile ? avatarFile.name : 'Upload New Avatar...'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Full Name *
            </label>
            <input
              type="text"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...registerProfile('name')}
            />
            {profileErrors.name && (
              <p className="mt-1 text-xs text-red-600">{profileErrors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Email Address *
            </label>
            <input
              type="email"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...registerProfile('email')}
            />
            {profileErrors.email && (
              <p className="mt-1 text-xs text-red-600">{profileErrors.email.message}</p>
            )}
          </div>

          <Button type="submit" variant="forest" size="md" disabled={profileSaving}>
            <Save className="h-4 w-4" />
            <span>{profileSaving ? 'Saving...' : 'Save Profile'}</span>
          </Button>
        </form>

        <form
          onSubmit={handlePasswordSubmit(onPasswordSave)}
          className="space-y-4 rounded-3xl border border-cream-200 bg-white p-6 shadow-card sm:p-7"
        >
          <div className="flex items-center gap-2.5 text-forest-800">
            <KeyRound className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-charcoal-900">Change Password</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Current Password *
            </label>
            <input
              type="password"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...registerPassword('currentPassword')}
            />
            {passwordErrors.currentPassword && (
              <p className="mt-1 text-xs text-red-600">
                {passwordErrors.currentPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              New Password *
            </label>
            <input
              type="password"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...registerPassword('newPassword')}
            />
            {passwordErrors.newPassword && (
              <p className="mt-1 text-xs text-red-600">{passwordErrors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Confirm New Password *
            </label>
            <input
              type="password"
              className="mt-1.5 w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              {...registerPassword('confirmPassword')}
            />
            {passwordErrors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">
                {passwordErrors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button type="submit" variant="gold" size="md" disabled={passwordSaving}>
            <KeyRound className="h-4 w-4" />
            <span>{passwordSaving ? 'Updating...' : 'Update Password'}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
