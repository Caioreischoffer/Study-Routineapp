export type ToastItem = { id: number; msg: string; error?: boolean };

export function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[60] grid justify-items-center gap-2 px-4 md:bottom-6">
      {items.map((t) => (
        <div
          key={t.id}
          role={t.error ? 'alert' : undefined}
          className={`pointer-events-auto w-full max-w-md rounded-xl px-4 py-3 text-[15px] shadow-lg ${t.error ? 'bg-[var(--err-toast)] text-white' : 'bg-ink text-sf'}`}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}
