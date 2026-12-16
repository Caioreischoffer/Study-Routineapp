'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/estudos', label: 'Hoje' },
  { href: '/estudos/semana', label: 'Semana' },
  { href: '/estudos/cursos', label: 'Cursos' },
];

export function EstudosTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Seções de Estudos" className="flex w-fit gap-1 rounded-lg border border-ln bg-sf2 p-1">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={path === t.href ? 'page' : undefined}
          className={`flex min-h-11 items-center rounded-md px-4 font-semibold ${path === t.href ? 'bg-sf text-pri shadow-[0_0_0_1px_var(--ln)]' : 'text-ink2'}`}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
