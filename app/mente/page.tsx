'use client';
import { useEffect, useState } from 'react';
import { Journal } from '@/components/mente/Journal';
import { Meditation } from '@/components/mente/Meditation';
import { Shelf } from '@/components/mente/Shelf';
import { Section } from '@/components/ui/Section';
import { useToday } from '@/lib/use-today';

const VIEWS = [['meditar', '🧘 Meditar'], ['diario', '✍️ Diário'], ['livros', '📖 Livros']] as const;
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
      <h1 className="text-[28px] font-bold md:text-[34px]">Mente</h1>
      <div role="group" aria-label="Seção" className="grid grid-cols-3 gap-1 rounded-lg border border-ln bg-sf2 p-1">
        {VIEWS.map(([k, l]) => <button key={k} type="button" aria-pressed={v === k} onClick={() => setV(k)} className={`min-h-11 rounded-md font-semibold ${v === k ? 'bg-sf text-pri' : 'text-ink2'}`}>{l}</button>)}
      </div>
      {v === 'meditar' && <Section title="Respirar"><Meditation done={!!t.rec.done?.meditation} onDone={() => { t.updateDay({ done: { ...t.rec.done, meditation: true } }); t.toast('Meditação feita.'); }} /></Section>}
      {v === 'diario' && <Journal t={t} />}
      {v === 'livros' && <Shelf t={t} />}
    </div>
  );
}
