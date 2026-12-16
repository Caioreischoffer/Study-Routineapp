import type { ReactNode } from 'react';

export type Tone = 'ok' | 'wn' | 'dg' | 'pr' | 'nu';

const TONES: Record<Tone, string> = {
  ok: 'bg-ok-bg text-ok-tx',
  wn: 'bg-wn-bg text-wn-tx',
  dg: 'bg-dg-bg text-dg-tx',
  pr: 'bg-pri-bg text-pri-tx',
  nu: 'bg-nu-bg text-nu-tx',
};

/** Soft status label: colour plus text, never colour alone. */
export function Pill({ tone = 'nu', dot = true, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-semibold ${TONES[tone]}`}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
