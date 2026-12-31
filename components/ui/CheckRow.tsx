import type { ReactNode } from 'react';
import { Checkbox } from './Checkbox';

/** A full-width row you can tap to check. `label` is the accessible name. */
export function CheckRow({ label, checked, onChange, meta, right, strike = true }: { strike?: boolean; label: string; checked: boolean; onChange: (on: boolean) => void; meta?: ReactNode; right?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-t border-ln px-4 first:border-t-0">
      <label className="flex min-h-14 flex-1 cursor-pointer items-center gap-3 py-2">
        <Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
        <span className="min-w-0">
          <span className={`block font-semibold ${checked && strike ? 'text-ink3 line-through decoration-1' : ''}`}>{label.replace(/ \d\d:\d\d$/, '')}</span>
          {meta && <span className="block text-sm text-ink3">{meta}</span>}
        </span>
      </label>
      {right}
    </li>
  );
}
