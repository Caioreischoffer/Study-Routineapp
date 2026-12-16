import { useId, type ReactNode } from 'react';

/** Card with a heading that names the region (for screen readers and tests). */
export function Section({ title, aside, children, className = '' }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`rounded-xl border border-ln bg-sf ${className}`}>
      <div className="flex min-h-14 items-center gap-3 border-b border-ln px-4 py-3">
        <h2 id={id} className="text-[17px] font-bold">{title}</h2>
        <span className="flex-1" />
        {aside}
      </div>
      {children}
    </section>
  );
}
