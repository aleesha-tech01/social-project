import { forwardRef } from 'react';
import clsx from 'clsx';

/**
 * Works as a plain controlled/uncontrolled input, or spread with
 * React Hook Form's register(): <Input label="Email" {...register('email')} />
 */
export const Input = forwardRef(function Input(
  { label, error, placeholder, type = 'text', className, as = 'input', rows = 4, ...rest },
  ref
) {
  const Field = as === 'textarea' ? 'textarea' : 'input';

  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark">{label}</span>}
      <Field
        ref={ref}
        type={as === 'textarea' ? undefined : type}
        rows={as === 'textarea' ? rows : undefined}
        placeholder={placeholder}
        className={clsx(
          'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/40',
          'focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition',
          'dark:bg-surface-dark dark:text-ink-dark dark:placeholder:text-ink-dark/40',
          error ? 'border-coral' : 'border-ink/15 dark:border-white/10',
          className
        )}
        {...rest}
      />
      {error && <span className="mt-1 block text-xs text-coral">{error}</span>}
    </label>
  );
});

export default Input;
