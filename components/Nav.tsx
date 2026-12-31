'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/rotina', label: 'Hoje', icon: '☀️', also: ['/calendario'] },
  { href: '/estudos', label: 'Estudo', icon: '📚', also: ['/revisao'] },
  { href: '/treino', label: 'Treino', icon: '🏋️', also: [] },
  { href: '/alimentacao', label: 'Comida', icon: '🍽️', also: [] },
  { href: '/mente', label: 'Mente', icon: '🧘', also: [] },
  { href: '/mais', label: 'Mais', icon: '⚙️', also: ['/plano', '/entrar'] },
];

/** Bottom bar on phones, top bar from 768 px. */
export function Nav({ dueCount = 0 }: { dueCount?: number }) {
  const path = usePathname() ?? '';
  return (
    <nav aria-label="Navegação" className="fixed inset-x-0 bottom-0 z-40 border-t border-ln bg-sf pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b md:pb-0">
      <div className="mx-auto flex max-w-6xl md:items-center md:gap-1 md:px-4">
        <span className="hidden items-center gap-2 pr-6 font-bold md:flex">
          <span className="grid size-7 place-content-center rounded-lg bg-pri-btn text-sm text-white">27</span>Plano 2027
        </span>
        {TABS.map((t) => {
          const on = path === t.href || path.startsWith(`${t.href}/`) || t.also.some((x) => path === x);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? 'page' : undefined}
              className={`relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold md:min-h-16 md:flex-none md:flex-row md:gap-2 md:border-b-2 md:px-3 md:text-base ${on ? 'text-pri md:border-pri' : 'text-ink2 md:border-transparent hover:text-ink'}`}
            >
              <span aria-hidden className="text-lg md:hidden">{t.icon}</span>
              {t.label}
              {t.href === '/estudos' && dueCount > 0 && (
                <span className="absolute top-1.5 right-[calc(50%-22px)] rounded-full bg-wn-bg px-1.5 text-[11px] font-bold text-wn-tx md:static">{dueCount}</span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
