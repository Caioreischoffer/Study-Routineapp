export function ProgressBar({ value, tone = 'pri', label }: { value: number; tone?: 'pri' | 'ok'; label?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/18" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`h-full rounded-full shadow-[0_0_10px_rgb(var(--glow)/.6)] transition-[width] duration-300 ${tone === 'ok' ? 'bg-ok' : 'bg-pri'}`} style={{ width: `${v}%` }} />
    </div>
  );
}
