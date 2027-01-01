'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/rotina', label: 'Hoje', d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4', also: ['/calendario'] },
  { href: '/estudos', label: 'Estudo', d: 'M12 6.5C10 5 7 4.500 3.500 4.500v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500zM12 6.500v13', also: ['/revisao'] },
  { href: '/treino', label: 'Treino', d: 'M3 12h18M6.500 8v8M17.500 8v8M4 10v4M20 10v4', also: [] },
  { href: '/alimentacao', label: 'Comida', d: 'M7 3v7M4.500 3v4.500a2.500 2.500 0 0 0 5 0V3M7 10v11M17 21v-7M17 14c-2 0-3-2-3-5.500S15.500 3 17 3z', also: [] },
  { href: '/mente', label: 'Mente', d: 'M9.500 19.500h5M10 16.500c0-2-3.500-3.300-3.500-7a5.500 5.500 0 0 1 11 0c0 3.700-3.500 5-3.500 7z', also: [] },
  { href: '/mais', label: 'Mais', d: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4', also: ['/plano', '/entrar'] },
];

/** Bottom bar on phones, a rail on the left from 768 px. */
export function Nav({ dueCount = 0 }: { dueCount?: number }) {
  const path = usePathname() ?? '';
  return (
    <nav aria-label="Navegação" className="barra fixed inset-x-0 bottom-0 z-40 border-t border-ln bg-sf pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-40 md:border-t-0 md:border-r md:py-7">
      <div className="flex md:flex-col md:gap-1">
        {TABS.map((t) => {
          const on = path === t.href || path.startsWith(`${t.href}/`) || t.also.some((x) => path === x);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? 'page' : undefined}
              className={`relative flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium md:min-h-13 md:flex-none md:flex-row md:justify-start md:gap-3 md:pl-6 md:text-lg ${on ? 'font-semibold text-pri' : 'text-ink2 hover:text-ink'}`}
            >
              {on && <span aria-hidden className="absolute top-0 h-[3px] w-9 rounded-full bg-current shadow-[0_0_10px_currentColor] md:top-3 md:left-0 md:h-7 md:w-[3px]" />}
              <svg aria-hidden viewBox="0 0 24 24" className="w-[22px] flex-none fill-none stroke-current stroke-[1.7]" strokeLinecap="round" strokeLinejoin="round"><path d={t.d} /></svg>
              {t.label}
              {t.href === '/estudos' && dueCount > 0 && (
                <span className="absolute top-1.5 right-[calc(50%-24px)] rounded-full bg-wn-bg px-1.5 text-[11px] font-bold text-wn-tx md:static">{dueCount}</span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
