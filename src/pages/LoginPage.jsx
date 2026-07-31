import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  if (isAuthenticated) {
    return <Navigate to="/dashboard/posts" replace />;
  }

  const redirectMessage = location.state?.message;
  const redirectTo = location.state?.from || '/dashboard/posts';

  async function onSubmit(data) {
    setFormError('');
    setSubmitting(true);
    try {
      login(data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-10">
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">Welcome back</h1>
      <p className="mt-1 text-sm text-ink/50 dark:text-ink-dark/50">Log in to keep looping.</p>

      {redirectMessage && (
        <div className="mt-4 rounded-xl bg-gold-soft px-3.5 py-2.5 text-sm text-ink">
          {redirectMessage}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
          })}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 6, message: 'Password must be at least 6 characters' },
          })}
        />

        {formError && <p className="text-sm text-coral">{formError}</p>}

        <Button type="submit" className="w-full" isLoading={submitting}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/60 dark:text-ink-dark/60">
        Don't have an account?{' '}
        <Link to="/signup" className="font-medium text-brand-600 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
