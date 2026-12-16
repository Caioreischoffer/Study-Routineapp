'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';

/** Modal dialog: focus moves inside, Escape closes, backdrop click closes. */
export function Dialog({ open, onClose, title, children, tone }: { open: boolean; onClose: () => void; title: string; children: ReactNode; tone?: 'danger' }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('input, textarea, select, button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-[rgba(16,19,27,.5)] sm:place-items-center" onClick={onClose}>
      <div
        ref={ref}
        role={tone === 'danger' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={id}
        onClick={(e) => e.stopPropagation()}
        className={`grid max-h-[92dvh] w-full gap-4 overflow-auto rounded-t-2xl border border-ln bg-sf p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:w-[min(560px,94vw)] sm:rounded-2xl ${tone === 'danger' ? 'border-t-4 border-t-dg' : ''}`}
      >
        <h2 id={id} className="text-xl font-bold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
