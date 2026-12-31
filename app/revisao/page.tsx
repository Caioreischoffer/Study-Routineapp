'use client';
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

const RATINGS: [1 | 2 | 3 | 4, string, string][] = [
  [1, 'Errei', 'não lembrei ou precisei de dica'],
  [2, 'Difícil', 'lembrei com muito esforço'],
  [3, 'Bom', 'lembrei com esforço normal'],
  [4, 'Fácil', 'lembrei na hora'],
];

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
    d.deleteCard(c.id);
    d.toast('Cartão apagado.');
  };
  const list = [...d.cards]
    .filter((c) => !query || `${c.con} ${c.top}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (a.due < b.due ? -1 : 1));

  return (
    <div className="grid gap-4">
      <EstudosTabs />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-pri-tx">Revisão espaçada</p>
          <h1 className="text-[28px] font-bold md:text-[34px]">Revisão</h1>
          <p className="text-ink2">Responda de memória primeiro, depois confira.</p>
        </div>
        <Button variant="primary" onClick={() => setCreating(true)}>Novo cartão</Button>
      </header>

      <Section title="Sessão de hoje" aside={due.length ? <Pill tone="wn">{due.length} para hoje</Pill> : <Pill tone="ok">Em dia</Pill>}>
        <div className="grid gap-3 p-4">
          {!card ? (
            <>
              <h2 className="text-xl font-bold">Nada para revisar hoje.</h2>
              <p className="text-ink2">Crie cartões depois de cada aula com o botão Criar cartão em Estudos.</p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm text-ink3">Cartão 1 de {due.length}<span className="flex-1" />{card.top && <Pill tone="pr" dot={false}>{card.top}</Pill>}</div>
              <h2 className="text-2xl font-bold">{card.con}</h2>
              {step === 'answer' ? (
                <>
                  <p className="text-ink2">Sem olhar nada, responda por escrito:</p>
                  <ol className="list-decimal pl-5"><li>O que é, em uma frase?</li><li>Quando você usaria e o que dá errado sem isso?</li><li>Explique o conceito em 2 a 4 frases.</li></ol>
                  <textarea aria-label="Sua resposta" rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} className="min-h-28 w-full rounded-lg border border-ln-in bg-sf p-3 text-base" />
                  <div className="flex justify-end"><Button variant="primary" onClick={() => setStep('check')}>Conferir</Button></div>
                </>
              ) : (
                <>
                  {answer && <div className="rounded-lg border border-ln bg-sf2 p-3"><b>Sua resposta</b><p className="whitespace-pre-wrap">{answer}</p></div>}
                  <div className="rounded-lg border border-ln bg-sf2 p-3"><b>Pontos do cartão</b><ul className="list-disc pl-5">{card.pts.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
                  <p className="text-sm text-ink3">Faltou a ideia central ou precisou de dica? Marque Errei.</p>
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                    {RATINGS.map(([r, l, h]) => {
                      const n = schedule(card, r).ivl;
                      return (
                        <button key={r} type="button" onClick={() => rate(card, r)}
                          className={`grid min-h-16 rounded-lg border bg-sf px-3 py-2 text-left font-semibold ${r === 1 ? 'border-dg text-dg-tx' : r === 4 ? 'border-ok text-ok-tx' : 'border-ln'}`}>
                          {l}<small className="font-normal text-ink3">{h} · volta em {n} dia{n > 1 ? 's' : ''}</small>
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

      <Section title={`Todos os cartões · ${d.cards.length}`} aside={<input type="search" aria-label="Buscar cartão" placeholder="Buscar" value={query} onChange={(e) => setQuery(e.target.value)} className="min-h-11 w-40 rounded-lg border border-ln-in bg-sf px-3 text-base" />}>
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
