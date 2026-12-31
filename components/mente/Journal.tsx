'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { promptFor } from '@/content/journal';
import { DIAS, MESES, parseIso, weekdayIndex } from '@/lib/date';
import type { Today } from '@/lib/use-today';

const long = (d: string) => { const x = parseIso(d); return `${DIAS[weekdayIndex(x)]}, ${x.getDate()} de ${MESES[x.getMonth()]} de ${x.getFullYear()}`; };

/** Today's page, and all pages read as a book. Saves by itself while typing. */
export function Journal({ t }: { t: Today }) {
  const saved = t.journal[t.today];
  const [title, setTitle] = useState(saved?.title ?? '');
  const [text, setText] = useState(saved?.text ?? '');
  const [book, setBook] = useState(false);
  const last = useRef(`${saved?.title ?? ''}\n${saved?.text ?? ''}`);
  const live = useRef({ title, text });
  live.current = { title, text };

  const save = () => {
    const v = live.current;
    const sig = `${v.title}\n${v.text}`;
    if (sig === last.current) return;
    last.current = sig;
    t.saveJournal({ date: t.today, ...v });
  };
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => { const id = setTimeout(() => saveRef.current(), 900); return () => clearTimeout(id); }, [title, text]);
  useEffect(() => () => saveRef.current(), []);
  // A page written elsewhere (with Claude) shows up here, unless something is being typed.
  useEffect(() => {
    if (!saved || `${live.current.title}\n${live.current.text}` !== last.current) return;
    last.current = `${saved.title}\n${saved.text}`;
    setTitle(saved.title);
    setText(saved.text);
  }, [saved]);

  const pages = Object.values(t.journal).filter((e) => e.text?.trim()).sort((a, b) => a.date.localeCompare(b.date));
  /** Opens a Claude chat with the request already written; it interviews, then writes the page. */
  const ask = `https://claude.ai/new?q=${encodeURIComponent(`Claude, vamos escrever meu diário de hoje (${long(t.today)}). Faça uma pergunta por vez, no máximo 4, e depois monte o texto em primeira pessoa, com as minhas palavras, como uma página de livro. Não invente nada. Pergunta para começar: ${promptFor(t.today)}`)}`;
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([pages.map((p) => `# ${p.title || long(p.date)}\n\n${long(p.date)}\n\n${p.text}\n`).join('\n')], { type: 'text/markdown' }));
    a.download = 'meu-diario.md';
    a.click();
  };

  if (book) {
    return (
      <div className="grid gap-4">
        <div className="flex gap-2"><Button onClick={() => setBook(false)}>← Voltar</Button>{pages.length > 0 && <Button variant="ghost" onClick={download}>Baixar</Button>}</div>
        <div className="mx-auto w-full max-w-2xl rounded-xl border border-ln bg-sf px-6 py-10 font-serif sm:px-12">
          <h2 className="text-center text-3xl font-bold">Meu diário</h2>
          <p className="mb-8 text-center text-ink3">{pages.length} {pages.length === 1 ? 'página' : 'páginas'}</p>
          {pages.map((p, i) => (
            <article key={p.date} className="border-t border-ln py-8">
              <p className="text-center text-sm text-ink3">Capítulo {i + 1} · {long(p.date)}</p>
              {p.title && <h3 className="mt-1 text-center text-2xl font-bold">{p.title}</h3>}
              <p className="mt-4 text-[19px] leading-[1.75] whitespace-pre-wrap">{p.text}</p>
            </article>
          ))}
          {!pages.length && <p className="text-center text-ink2">Sua primeira página ainda está em branco.</p>}
        </div>
      </div>
    );
  }
  return (
    <Section title={long(t.today)} aside={<Button variant="ghost" onClick={() => setBook(true)}>📖&nbsp;Ler</Button>}>
      <div className="grid gap-3 p-4">
        <p className="rounded-lg px-4 py-3 text-lg" style={{ background: 'color-mix(in srgb, var(--c-mente) 12%, transparent)' }}>{promptFor(t.today)}</p>
        <input aria-label="Título do capítulo" placeholder="Título do capítulo (opcional)" value={title} onChange={(e) => setTitle(e.target.value)} className="min-h-12 rounded-lg border border-ln-in bg-sf px-3 font-serif text-xl font-bold" />
        <textarea aria-label="Texto do diário" placeholder="Hoje…" rows={9} value={text} onChange={(e) => setText(e.target.value)} className="rounded-lg border border-ln-in bg-sf p-3 font-serif text-[19px] leading-relaxed" />
        <div className="flex flex-wrap items-center gap-2">
          <a href={ask} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-ln px-4 font-semibold">✨ Escrever com o Claude ↗</a>
          <Button variant={t.rec.done?.journal ? 'secondary' : 'primary'} disabled={!text.trim() && !t.rec.done?.journal} onClick={() => { save(); t.updateDay({ done: { ...t.rec.done, journal: !t.rec.done?.journal } }); }}>{t.rec.done?.journal ? '✓ Feito' : 'Pronto por hoje'}</Button>
          <span className="text-sm text-ink3">Salva sozinho</span>
        </div>
      </div>
    </Section>
  );
}
