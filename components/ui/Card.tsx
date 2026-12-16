import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-ln bg-sf ${className}`}>{children}</section>;
}

export function CardHeader({ title, children, as: H = 'h2' }: { title: ReactNode; children?: ReactNode; as?: 'h2' | 'h3' }) {
  return (
    <div className="flex min-h-14 items-center gap-3 border-b border-ln px-4 py-3">
      <H className="text-[17px] font-bold">{title}</H>
      <span className="flex-1" />
      {children}
    </div>
  );
}
