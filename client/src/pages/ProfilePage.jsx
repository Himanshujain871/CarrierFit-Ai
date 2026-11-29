/**
 * client/src/pages/ProfilePage.jsx
 * User profile page with editable name and target role.
 */
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Save, Mail, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import { cn, formatDate } from '@/lib/utils';
import { ButtonLoader } from '@/components/ui/Loader';

export default function ProfilePage() {
  const { user, updateProfile, isLoading } = useAuthStore();
  const { isDark } = useThemeStore();

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    defaultValues: {
      name: user?.name || '',
      targetRole: user?.targetRole || '',
    },
  });

  const onSubmit = async (data) => {
    const result = await updateProfile(data);
    if (result.success) {
      toast.success('Profile updated!');
    } else {
      toast.error(result.message || 'Update failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="section-title text-2xl">Profile</h1>

      {/* User info card */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <p className={cn('text-lg font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
              {user?.name}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Mail size={13} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
              <span className={cn('text-sm', isDark ? 'text-slate-400' : 'text-slate-500')}>
                {user?.email}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Shield size={13} className={isDark ? 'text-slate-500' : 'text-slate-400'} />
              <span className={cn('text-xs', isDark ? 'text-slate-500' : 'text-slate-400')}>
                Member since {formatDate(user?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
              Full Name
            </label>
            <input
              type="text"
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
              className="input-base"
            />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
              Target Job Role
            </label>
            <input
              type="text"
              {...register('targetRole')}
              className="input-base"
              placeholder="e.g. MERN Developer, Data Analyst"
            />
          </div>

          <button type="submit" disabled={isLoading || !isDirty} className="btn-primary">
            {isLoading ? <ButtonLoader text="Saving" /> : <><Save size={16} /> Save Changes</>}
          </button>
        </form>
      </div>
    </div>
  );
}
