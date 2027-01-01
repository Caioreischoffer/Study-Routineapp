'use client';
import Link from 'next/link';
import { Hero } from '@/components/ui/Hero';
import { Object3D } from '@/components/ui/Object3D';

const ITEMS = [
  ['/mais/notificacoes', 'sino', 'Avisos'],
  ['/calendario', 'calendario', 'Calendário'],
  ['/plano', 'trofeu', 'Metas e horários'],
  ['/entrar', 'cartas', 'Conta'],
];

export default function MaisPage() {
  return (
    <div className="grid gap-4">
      <Hero art="engrenagem" title="Mais" sub="Avisos, metas e conta." />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {ITEMS.map(([href, art, title]) => (
          <li key={href}><Link href={href} className="vidro grid justify-items-center p-3 text-center text-lg font-semibold hover:bg-white/10"><Object3D name={art} className="size-28" />{title}</Link></li>
        ))}
      </ul>
      <footer className="vidro p-4 text-sm leading-relaxed text-ink2">
        <p>BodyParts3D © The Database Center for Life Science. A Locked In preencheu e suavizou a figura, simplificou a cabeça e definiu as divisões musculares. No Ace07x, ajustamos os grupos musculares, a iluminação e as cores do treino.</p>
        <div className="mt-2 flex flex-wrap gap-x-5">
          <a className="inline-flex items-center text-pri-tx underline underline-offset-2" href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">BodyParts3D</a>
          <a className="inline-flex items-center text-pri-tx underline underline-offset-2" href="https://creativecommons.org/licenses/by/4.0/">CC Attribution 4.0 International</a>
          <a className="inline-flex items-center text-pri-tx underline underline-offset-2" href="https://github.com/murphyaidanbusiness-ux/locked-in-dashboard/blob/main/dashboard/assets/figure.js">Figura adaptada por Locked In</a>
        </div>
      </footer>
      <p className="text-center text-sm tracking-wide text-ink2">Ace07x · by ACEON</p>
    </div>
  );
}
