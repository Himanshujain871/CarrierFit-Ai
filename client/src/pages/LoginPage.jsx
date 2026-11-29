/**
 * client/src/pages/LoginPage.jsx
 * Login form with email/password and link to register.
 */
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';
import { ButtonLoader } from '@/components/ui/Loader';

export default function LoginPage() {
  const { login, isLoading, error, clearError } = useAuthStore();
  const { isDark } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (formData) => {
    clearError();
    const result = await login(formData);
    if (result.success) {
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } else {
      toast.error(result.message || 'Login failed');
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className={cn('text-2xl font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
          Welcome Back
        </h1>
        <p className={cn('text-sm mt-1.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
          Sign in to continue your career journey
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email */}
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
            Email
          </label>
          <input
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
            })}
            className="input-base"
            placeholder="you@example.com"
            autoComplete="email"
          />
          {errors.email && (
            <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password', { required: 'Password is required' })}
              className="input-base pr-10"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2 p-0.5',
                isDark ? 'text-slate-400' : 'text-slate-500'
              )}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Server error */}
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Submit */}
        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          {isLoading ? (
            <ButtonLoader text="Signing in" />
          ) : (
            <>
              <LogIn size={16} /> Sign In
            </>
          )}
        </button>
      </form>

      {/* Register link */}
      <p className={cn('text-center text-sm mt-6', isDark ? 'text-slate-400' : 'text-slate-500')}>
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-brand-500 font-semibold hover:text-brand-400 transition-colors">
          Sign Up
        </Link>
      </p>
    </div>
  );
}
