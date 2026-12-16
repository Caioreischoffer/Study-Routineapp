import type { InputHTMLAttributes } from 'react';

/** 24 px box inside a 44 px touch area (the label around it). */
export function Checkbox(p: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <input
      type="checkbox"
      {...p}
      className={`grid size-6 flex-none cursor-pointer appearance-none place-content-center rounded-md border-2 border-ln-in bg-sf checked:border-ck checked:bg-ck after:hidden checked:after:block after:h-1.5 after:w-3 after:-translate-y-px after:-rotate-45 after:border-b-[2.5px] after:border-l-[2.5px] after:border-white after:content-[''] ${p.className ?? ''}`}
    />
  );
}
