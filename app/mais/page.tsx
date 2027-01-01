'use client';
import Link from 'next/link';
import { Section } from '@/components/ui/Section';
import { useAppData } from '@/lib/app-data';
import { SCENES, sceneOf } from '@/lib/inicio';
import { THEMES, themeOf } from '@/lib/theme';

const ITEMS = [
  ['/mais/notificacoes', '🔔', 'Avisos'],
  ['/calendario', '🗓️', 'Calendário'],
  ['/plano', '🎯', 'Metas e horários'],
  ['/entrar', '☁️', 'Conta'],
];

export default function MaisPage() {
  const d = useAppData();
  const cur = themeOf(d.settings.theme);
  return (
    <div className="grid gap-4">
      <h1 className="text-[28px] font-bold md:text-[34px]">Mais</h1>
      <ul className="grid grid-cols-2 gap-3">
        {ITEMS.map(([href, icon, title]) => (
          <li key={href}><Link href={href} className="grid min-h-28 content-center justify-items-center gap-2 rounded-2xl border border-ln bg-sf p-3 text-center text-lg font-bold hover:bg-sf2"><span aria-hidden className="text-4xl">{icon}</span>{title}</Link></li>
        ))}
      </ul>
      <Section title="Cores das outras telas">
        <div className="grid grid-cols-3 gap-3 p-4">
          {THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === cur} onClick={() => d.saveSettings({ ...d.settings, theme: t.id })} className={`grid gap-2 rounded-xl border-2 p-2 text-sm font-semibold ${t.id === cur ? 'border-pri' : 'border-ln'}`}>
              <span aria-hidden className="grid h-20 content-end gap-1.5 rounded-lg p-2" style={{ background: t.colors[0] }}>
                <span className="h-5 rounded" style={{ background: t.colors[1] }} /><span className="h-4 w-2/3 rounded" style={{ background: t.colors[2] }} />
              </span>
              {t.name}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Fundo da tela inicial">
        <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-5">
          {SCENES.map((x) => {
            const on = sceneOf(d.settings.scene).id === x.id;
            return (
              <button key={x.id} type="button" aria-pressed={on} onClick={() => d.saveSettings({ ...d.settings, scene: x.id })} className={`grid gap-1 rounded-xl border-2 p-2 text-left ${on ? 'border-pri' : 'border-ln'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/cenas/${x.id}-p.webp`} alt="" className="h-20 w-full rounded-lg object-cover" />
                <span className="text-sm font-semibold">{x.name}</span><span className="text-xs text-ink3">{x.by}</span>
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
