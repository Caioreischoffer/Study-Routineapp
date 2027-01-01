'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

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
  // On the body: a glass panel around it would trap a fixed element.
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-end bg-[rgba(13,10,12,.66)] sm:place-items-center" onClick={onClose}>
      <div
        ref={ref}
        role={tone === 'danger' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={id}
        onClick={(e) => e.stopPropagation()}
        className={`grid max-h-[92dvh] w-full gap-4 overflow-auto sobe rounded-t-3xl border border-white/20 bg-[linear-gradient(180deg,rgba(255,255,255,.09),transparent_120px)] bg-sf p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:w-[min(560px,94vw)] sm:rounded-3xl ${tone === 'danger' ? 'border-t-4 border-t-dg' : ''}`}
      >
        <h2 id={id} className="text-2xl font-light">{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
