/**
 * client/src/pages/RegisterPage.jsx
 * Registration form with name, email, password, and link to login.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';
import { ButtonLoader } from '@/components/ui/Loader';

export default function RegisterPage() {
  const { register: registerUser, isLoading, error, clearError } = useAuthStore();
  const { isDark } = useThemeStore();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = async (formData) => {
    clearError();
    const result = await registerUser(formData);
    if (result.success) {
      toast.success('Account created! Welcome to CareerFit AI.');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error(result.message || 'Registration failed');
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className={cn('text-2xl font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
          Create Account
        </h1>
        <p className={cn('text-sm mt-1.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
          Start your AI-powered career journey
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name */}
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
            Full Name
          </label>
          <input
            type="text"
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'At least 2 characters' },
            })}
            className="input-base"
            placeholder="John Doe"
            autoComplete="name"
          />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
        </div>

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
          {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
        </div>

        {/* Password */}
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'At least 8 characters' },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                  message: 'Must include uppercase, lowercase, and a number',
                },
              })}
              className="input-base pr-10"
              placeholder="••••••••"
              autoComplete="new-password"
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
          {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
          <p className={cn('text-xs mt-1.5', isDark ? 'text-slate-500' : 'text-slate-400')}>
            Min 8 chars, uppercase, lowercase & number required
          </p>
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
            <ButtonLoader text="Creating account" />
          ) : (
            <>
              <UserPlus size={16} /> Create Account
            </>
          )}
        </button>
      </form>

      {/* Login link */}
      <p className={cn('text-center text-sm mt-6', isDark ? 'text-slate-400' : 'text-slate-500')}>
        Already have an account?{' '}
        <Link to="/login" className="text-brand-500 font-semibold hover:text-brand-400 transition-colors">
          Sign In
        </Link>
      </p>
    </div>
  );
}
