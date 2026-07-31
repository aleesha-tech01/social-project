import clsx from 'clsx';
import { initialOf, colorForName } from '../../utils/helpers';

const SIZE_MAP = {
  sm: { box: 'w-8 h-8', text: 'text-xs' },
  md: { box: 'w-12 h-12', text: 'text-base' },
  lg: { box: 'w-20 h-20', text: 'text-2xl' },
};

export function Avatar({ src, name = '', size = 'md', className }) {
  const dims = SIZE_MAP[size] || SIZE_MAP.md;

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={clsx(dims.box, 'rounded-full object-cover shrink-0', className)}
      />
    );
  }

  return (
    <div
      className={clsx(
        dims.box,
        dims.text,
        'rounded-full shrink-0 flex items-center justify-center font-display font-semibold text-white'
      )}
      style={{ backgroundColor: colorForName(name) }}
      aria-label={name}
    >
      {initialOf(name)}
    </div>
  );
}

export default Avatar;
