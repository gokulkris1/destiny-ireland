import { type ReactNode } from 'react';

type Variant = 'green' | 'gold' | 'red' | 'blue' | 'gray';

const classes: Record<Variant, string> = {
  green: 'bg-primary-light text-primary',
  gold: 'bg-gold-light text-gold-dark',
  red: 'bg-error-light text-error',
  blue: 'bg-info-light text-info',
  gray: 'bg-gray-100 text-gray-600',
};

export function Badge({ children, variant = 'gray' }: { children: ReactNode; variant?: Variant }) {
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${classes[variant]}`}>
      {children}
    </span>
  );
}
