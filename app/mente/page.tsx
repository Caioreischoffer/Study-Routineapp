'use client';
import { Hero } from '@/components/ui/Hero';
import { useEffect, useState } from 'react';
import { Journal } from '@/components/mente/Journal';
import { Meditation } from '@/components/mente/Meditation';
import { Shelf } from '@/components/mente/Shelf';
import { useToday } from '@/lib/use-today';

const VIEWS = [['meditar', 'Meditar'], ['diario', 'Diário'], ['livros', 'Livros']] as const;
type V = (typeof VIEWS)[number][0];

export default function MentePage() {
  const t = useToday();
  const [v, setV] = useState<V>('meditar');
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('ver');
    if (VIEWS.some(([k]) => k === q)) setV(q as V);
  }, []);
  return (
    <div className="grid gap-4">
      <Hero art={v === 'meditar' ? 'vela' : 'livros'} eyebrow="Mente" title={{ meditar: 'Respire um pouco', diario: 'Meu diário', livros: 'Minha estante' }[v]} />
      <div role="group" aria-label="Seção" className="grid grid-cols-3 gap-1 vidrinho rounded-2xl p-1">
        {VIEWS.map(([k, l]) => <button key={k} type="button" aria-pressed={v === k} onClick={() => setV(k)} className={`min-h-11 rounded-xl font-semibold ${v === k ? 'bg-white/20 text-ink' : 'text-ink2'}`}>{l}</button>)}
      </div>
      {v === 'meditar' && <Meditation done={!!t.rec.done?.meditation} onDone={() => { t.updateDay({ done: { ...t.rec.done, meditation: true } }); t.toast('Meditação feita.'); }} />}
      {v === 'diario' && <Journal t={t} />}
      {v === 'livros' && <Shelf t={t} />}
    </div>
  );
}
