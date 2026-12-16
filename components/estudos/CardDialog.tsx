'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useAppData } from '@/lib/app-data';
import { addDays, iso } from '@/lib/date';

const field = 'min-h-11 w-full rounded-lg border border-ln-in bg-sf px-3 py-2 text-base text-ink';

/** New flashcard; first review tomorrow. */
export function CardDialog({ open, onClose, topic = '', concept = '' }: { open: boolean; onClose: () => void; topic?: string; concept?: string }) {
  const d = useAppData();
  const [con, setCon] = useState(concept);
  const [top, setTop] = useState(topic);
  const [pts, setPts] = useState('');
  useEffect(() => {
    if (open) { setCon(concept); setTop(topic); setPts(''); }
  }, [open, topic, concept]);
  const topics = [...new Set([...d.courses.filter((c) => c.st === 'ativo' || c.st === 'apoio').map((c) => c.name.split(' —')[0]), ...d.cards.map((c) => c.top).filter(Boolean)])];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const points = pts.split('\n').map((x) => x.trim()).filter(Boolean);
    if (!con.trim() || !points.length) return;
    d.saveCard({
      id: `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      con: con.trim(), top: top.trim(), pts: points, due: iso(addDays(d.now, 1)),
      ivl: 0, ease: 2.5, reps: 0, hist: [], created: d.today,
    });
    d.toast('Cartão criado. Primeira revisão amanhã.');
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="Novo cartão">
      <form onSubmit={submit} className="grid gap-3">
        <label className="grid gap-1 font-semibold text-ink2">Conceito<input required value={con} onChange={(e) => setCon(e.target.value)} placeholder="Ex.: list comprehension" className={field} /></label>
        <label className="grid gap-1 font-semibold text-ink2">Tópico ou curso<input list="topics" value={top} onChange={(e) => setTop(e.target.value)} placeholder="Ex.: CS50P" className={field} /></label>
        <datalist id="topics">{topics.map((t) => <option key={t} value={t} />)}</datalist>
        <label className="grid gap-1 font-semibold text-ink2">Pontos principais, um por linha<textarea required value={pts} onChange={(e) => setPts(e.target.value)} rows={4} className={field} /></label>
        <p className="text-sm text-ink3">Primeira revisão amanhã.</p>
        <div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" variant="primary">Adicionar</Button></div>
      </form>
    </Dialog>
  );
}
