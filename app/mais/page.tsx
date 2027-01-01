'use client';
import Link from 'next/link';
import { Hero } from '@/components/ui/Hero';
import { Object3D } from '@/components/ui/Object3D';
import { Section } from '@/components/ui/Section';
import { useAppData } from '@/lib/app-data';
import { SCENES, sceneOf } from '@/lib/inicio';

const ITEMS = [
  ['/mais/notificacoes', 'sino', 'Avisos'],
  ['/calendario', 'calendario', 'Calendário'],
  ['/plano', 'trofeu', 'Metas e horários'],
  ['/entrar', 'cartas', 'Conta'],
];

export default function MaisPage() {
  const d = useAppData();
  const cur = sceneOf(d.settings.scene).id;
  return (
    <div className="grid gap-4">
      <Hero art="engrenagem" title="Mais" sub="Avisos, metas e o fundo do app." />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {ITEMS.map(([href, art, title]) => (
          <li key={href}><Link href={href} className="vidro grid justify-items-center p-3 text-center text-lg font-semibold hover:bg-white/10"><Object3D name={art} className="size-28" />{title}</Link></li>
        ))}
      </ul>
      <Section title="Fundo e cor do app">
        <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-5">
          {SCENES.map((x) => (
            <button key={x.id} type="button" aria-pressed={cur === x.id} onClick={() => d.saveSettings({ ...d.settings, scene: x.id })} className={`grid gap-1 rounded-2xl border-2 p-2 text-left ${cur === x.id ? 'border-pri bg-white/10' : 'border-white/15'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/cenas/${x.id}-p.webp`} alt="" className="h-20 w-full rounded-xl object-cover" />
              <span className="flex items-center gap-2 text-sm font-semibold"><span aria-hidden className="size-3 flex-none rounded-full" style={{ background: x.acc }} />{x.name}</span><span className="text-xs text-ink3">{x.by}</span>
            </button>
          ))}
        </div>
      </Section>
      <footer className="vidro p-4 text-sm leading-relaxed text-ink2">
        <p><a className="underline" href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">BodyParts3D</a>, © The Database Center for Life Science licensed under <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC Attribution 4.0 International</a>.</p>
        <p className="mt-2">A <a className="underline" href="https://github.com/murphyaidanbusiness-ux/locked-in-dashboard/blob/main/dashboard/assets/figure.js">figura adaptada por Locked In</a> foi preenchida, suavizada e recolorida, com divisões musculares e cabeça lisa. No Ace07x, ajustamos os grupos musculares, a iluminação e as cores do treino.</p>
      </footer>
    </div>
  );
}
