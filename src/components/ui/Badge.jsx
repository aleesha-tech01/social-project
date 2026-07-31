import clsx from 'clsx';

const VARIANTS = {
  draft: 'bg-slate2-soft text-slate2',
  public: 'bg-sage-soft text-sage',
  private: 'bg-coral-soft text-coral',
};

const LABELS = {
  draft: 'Draft',
  public: 'Public',
  private: 'Private',
};

export function Badge({ variant = 'public', className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        VARIANTS[variant],
        className
      )}
    >
      {LABELS[variant]}
    </span>
  );
}

export default Badge;
