'use client';
import { useEffect, useRef, useState } from 'react';
import { shelf } from '@/content/books';
import { iso } from '@/lib/date';
import type { DayRecord } from '@/lib/store/types';
import { tell } from '@/lib/tell';
import type { Book } from '@/lib/types';
import type { Today } from '@/lib/use-today';

type Rec = { lang: string; interimResults: boolean; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; onerror: () => void; start(): void; stop(): void };

/** One box for anything: it checks, logs or writes it on today's list. */
export function Tell({ t }: { t: Today }) {
  const [text, setText] = useState('');
  const [answer, setAnswer] = useState<{ said: string; rec: DayRecord; book?: Book } | null>(null);
  const [mic, setMic] = useState<(new () => Rec) | null>(null);
  const [on, setOn] = useState(false);
  const live = useRef<Rec | null>(null);
  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const S = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (S) setMic(() => S);
    return () => live.current?.stop();
  }, []);

  const send = (value: string) => {
    if (!value.trim()) return;
    const book = shelf(t.books).find((b) => b.status === 'lendo');
    const r = tell(value, { rec: t.rec, blocks: t.schedule, now: t.now, page: book ? book.page ?? 0 : undefined, id: () => Math.random().toString(36).slice(2, 10) });
    const undoBook = r.page !== undefined ? book : undefined;
    if (Object.keys(r.patch).length) t.updateDay(r.patch);
    if (book && r.page !== undefined) t.saveBook({ ...book, page: book.pages ? Math.min(r.page, book.pages) : r.page, updated: iso(t.date) });
    setAnswer({ said: r.said.join(' · '), rec: t.rec, book: undoBook });
    setText('');
  };
  const listen = () => {
    if (on) return live.current?.stop();
    const r = new mic!();
    live.current = r;
    r.lang = 'pt-BR';
    r.interimResults = false;
    r.onresult = (e) => setText((x) => `${x} ${e.results[0][0].transcript}`.trim());
    r.onend = r.onerror = () => setOn(false);
    try { r.start(); setOn(true); } catch { setOn(false); }
  };

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="vidro flex items-center gap-1 rounded-[32px]! p-2 focus-within:border-pri">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Conte qualquer coisa do seu dia" placeholder="Conte seu dia" autoComplete="off" enterKeyHint="send" className="min-h-11 min-w-0 flex-1 bg-transparent px-4 text-lg outline-none placeholder:text-ink3" />
        {mic && (
          <button type="button" onClick={listen} aria-pressed={on} aria-label={on ? 'Parar de ouvir' : 'Falar'} className={`grid size-11 flex-none place-content-center rounded-full ${on ? 'bg-pri text-pri-on' : ''}`}>
            <svg viewBox="0 0 24 24" className="w-5 fill-none stroke-current stroke-[1.7]" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></svg>
          </button>
        )}
        <button className="size-11 flex-none rounded-full bg-pri-btn font-semibold text-pri-on hover:bg-pri-btn-h" aria-label="Enviar"><span aria-hidden className="text-2xl">↑</span></button>
      </form>
      <p role="status" className="sombra mt-2 flex min-h-7 flex-wrap items-center gap-x-3 px-4 text-[15px]">
        {answer ? <>{answer.said}<button type="button" className="min-h-9 font-semibold text-pri underline underline-offset-4" onClick={() => { t.saveDay(answer.rec); if (answer.book) t.saveBook(answer.book); setAnswer(null); }}>Desfazer</button></> : <span className="text-ink2">Tente: “li até a página 40, dentista às 15h”</span>}
      </p>
    </div>
  );
}
