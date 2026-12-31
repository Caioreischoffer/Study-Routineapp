import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const V: Record<Variant, string> = {
  primary: 'bg-pri-btn text-pri-on border-pri-btn hover:bg-pri-btn-h hover:border-pri-btn-h',
  secondary: 'bg-sf text-ink border-ln hover:bg-sf2',
  danger: 'bg-dg text-white border-dg',
  ghost: 'bg-transparent text-ink2 border-transparent hover:bg-sf2',
};

export function Button({ variant = 'secondary', className = '', type = 'button', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 text-base font-semibold disabled:opacity-50 ${V[variant]} ${className}`}
      {...p}
    />
  );
}
