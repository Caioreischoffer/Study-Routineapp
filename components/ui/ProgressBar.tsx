export function ProgressBar({ value, tone = 'pri', label }: { value: number; tone?: 'pri' | 'ok'; label?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="h-2 overflow-hidden rounded bg-ln" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`h-full rounded transition-[width] duration-300 ${tone === 'ok' ? 'bg-ok' : 'bg-pri'}`} style={{ width: `${v}%` }} />
    </div>
  );
}
