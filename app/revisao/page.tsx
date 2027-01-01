'use client';
import { Hero } from '@/components/ui/Hero';
import { useState } from 'react';
import { CardDialog } from '@/components/estudos/CardDialog';
import { EstudosTabs } from '@/components/estudos/EstudosTabs';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { useAppData } from '@/lib/app-data';
import { addDays, iso, parseIso, shortDate } from '@/lib/date';
import { dueCards, schedule } from '@/lib/srs';
import type { Card } from '@/lib/types';

const RATINGS = ['Errei', 'Difícil', 'Bom', 'Fácil'] as const;

export default function RevisaoPage() {
  const d = useAppData();
  const [step, setStep] = useState<'answer' | 'check'>('answer');
  const [answer, setAnswer] = useState('');
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState('');
  const due = dueCards(d.cards, d.today);
  const card = due[0];

  const rate = (c: Card, r: 1 | 2 | 3 | 4) => {
    const n = schedule(c, r);
    const next = iso(addDays(d.now, n.ivl));
    d.saveCard({ ...c, ...n, due: next, hist: [...(c.hist ?? []).slice(-19), { d: d.today, r, a: answer.slice(0, 400) }] });
    d.toast(`“${c.con}” volta em ${shortDate(parseIso(next))}.`);
    setStep('answer');
    setAnswer('');
  };
  const remove = async (c: Card) => {
    if (!(await d.confirm({ title: 'Apagar cartão?', body: `“${c.con}” e todo o histórico de revisões dele serão apagados. Isso não pode ser desfeito.` }))) return;
    if (card?.id === c.id) { setStep('answer'); setAnswer(''); }
    d.deleteCard(c.id);
    d.toast('Cartão apagado.');
  };
  const list = [...d.cards]
    .filter((c) => !query || `${c.con} ${c.top}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (a.due < b.due ? -1 : 1));

  return (
    <div className="grid gap-4">
      <EstudosTabs />
      <Hero art="cartas" title="Revisão" sub="Tente lembrar e vire o cartão.">
        <Button variant="primary" onClick={() => setCreating(true)}>Novo cartão</Button>
      </Hero>

      <Section title="Sessão de hoje" aside={due.length ? <Pill tone="wn">{due.length} para hoje</Pill> : <Pill tone="ok">Em dia</Pill>}>
        <div className="grid min-w-0 grid-cols-1 gap-3 p-4">
          {!card ? (
            <>
              <h2 className="text-xl font-bold">Nada para revisar hoje.</h2>
              <p className="text-ink2">Crie cartões depois de cada aula com o botão Criar cartão em Estudos.</p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm text-ink3">Cartão 1 de {due.length}<span className="flex-1" />{card.top && <Pill tone="pr" dot={false}>{card.top}</Pill>}</div>
              <button key={card.id} type="button" aria-label={step === 'answer' ? 'Conferir' : 'Voltar ao conceito'}
                aria-describedby="review-face" className="review-flip" onClick={() => setStep(step === 'answer' ? 'check' : 'answer')}>
                <span className="review-inner" data-back={step === 'check'}>
                  <span className="review-face" id={step === 'answer' ? 'review-face' : undefined} aria-hidden={step !== 'answer'}>
                    <strong className="text-3xl">{card.con}</strong>
                    <span className="text-sm text-pri">Toque para virar</span>
                  </span>
                  <span className="review-face review-back" id={step === 'check' ? 'review-face' : undefined} aria-hidden={step !== 'check'}>
                    <strong className="text-pri">{card.con}</strong>
                    {card.pts.map((p, i) => <span key={i} className="before:content-['•_']">{p}</span>)}
                  </span>
                </span>
              </button>
              {step === 'answer' ? (
                <details>
                  <summary className="min-h-11 cursor-pointer py-2 text-ink2">Escrever resposta (opcional)</summary>
                  <textarea aria-label="Sua resposta" rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} className="w-full rounded-lg border border-ln-in bg-sf p-3 text-base" />
                </details>
              ) : (
                <>
                  {answer && <div className="rounded-lg border border-ln bg-sf2 p-3"><b>Sua resposta</b><p className="whitespace-pre-wrap wrap-anywhere">{answer}</p></div>}
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                    {RATINGS.map((l, index) => {
                      const r = (index + 1) as 1 | 2 | 3 | 4;
                      const n = schedule(card, r).ivl;
                      return (
                        <button key={r} type="button" aria-label={`${l} ${n} dia${n > 1 ? 's' : ''}`} onClick={() => rate(card, r)}
                          className={`grid min-h-16 rounded-lg border bg-sf px-3 py-2 text-left font-semibold ${r === 1 ? 'border-dg text-dg-tx' : r === 4 ? 'border-ok text-ok-tx' : 'border-ln'}`}>
                          {l}<small className="font-normal text-ink3">{n} dia{n > 1 ? 's' : ''}</small>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </Section>

      <Section title={`Todos os cartões · ${d.cards.length}`} aside={<input type="search" aria-label="Buscar cartão" placeholder="Buscar" value={query} onChange={(e) => setQuery(e.target.value)} className="min-h-11 w-28 sm:w-40 rounded-lg border border-ln-in bg-sf px-3 text-base" />}>
        <ul>
          {list.map((c) => (
            <li key={c.id} className="flex items-center gap-3 border-t border-ln px-4 py-2 first:border-t-0">
              <span className="min-w-0 flex-1"><b>{c.con}</b><span className="block text-sm text-ink3">{c.top} · intervalo {c.ivl || 0} dia{(c.ivl || 0) === 1 ? '' : 's'}</span></span>
              {c.due < d.today ? <Pill tone="dg">Atrasado</Pill> : c.due === d.today ? <Pill tone="wn">Hoje</Pill> : <Pill>{shortDate(parseIso(c.due))}</Pill>}
              <button type="button" aria-label={`Apagar ${c.con}`} onClick={() => remove(c)} className="grid size-11 place-content-center rounded-lg text-xl text-ink3 hover:bg-dg-bg hover:text-dg-tx">×</button>
            </li>
          ))}
          {!list.length && <li className="px-4 py-3 text-ink2">{d.cards.length ? 'Nenhum cartão encontrado.' : 'Nenhum cartão ainda.'}</li>}
        </ul>
      </Section>
      <CardDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
