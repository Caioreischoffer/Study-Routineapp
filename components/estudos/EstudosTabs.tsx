'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/estudos', label: 'Hoje' },
  { href: '/estudos/trilha', label: 'Trilha' },
  { href: '/revisao', label: 'Revisão' },
  { href: '/estudos/semana', label: 'Organizar' },
];

export function EstudosTabs() {
  const path = usePathname();
  const on = (href: string) => path === href || (href === '/estudos/semana' && path === '/estudos/cursos');
  return (
    <div className="grid gap-2">
    <nav aria-label="Seções de Estudos" className="flex w-full max-w-xl gap-1 overflow-x-auto rounded-lg border border-ln bg-sf2 p-1">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={on(t.href) ? 'page' : undefined}
          className={`flex min-h-11 flex-1 shrink-0 items-center justify-center rounded-md px-2.5 font-semibold ${on(t.href) ? 'bg-sf text-pri shadow-[0_0_0_1px_var(--ln)]' : 'text-ink2'}`}>
          {t.label}
        </Link>
      ))}
    </nav>
    {on('/estudos/semana') && (
      <nav aria-label="Organizar" className="flex gap-2">
        {[['/estudos/semana', 'Semana'], ['/estudos/cursos', 'Cursos']].map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className={`flex min-h-11 items-center rounded-full border px-4 font-semibold ${path === href ? 'border-pri text-pri' : 'border-ln text-ink2'}`}>{label}</Link>)}
      </nav>
    )}
    </div>
  );
}
