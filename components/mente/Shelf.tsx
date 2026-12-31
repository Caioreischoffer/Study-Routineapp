'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Pill, type Tone } from '@/components/ui/Pill';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Section } from '@/components/ui/Section';
import { shelf } from '@/content/books';
import type { Book, BookStatus } from '@/lib/types';
import type { Today } from '@/lib/use-today';

const LABEL: Record<Exclude<BookStatus, 'removido'>, [string, Tone]> = { lendo: ['Lendo', 'pr'], pausado: ['Pausado', 'wn'], quero: ['Quero ler', 'nu'], estante: ['Na estante', 'nu'], lido: ['Lido', 'ok'] };
const SPINE = ['#3f50c9', '#a63d2f', '#1f7a4c', '#8a5a14', '#6b3fa0', '#0b6b7d', '#a02c62', '#4b5563'];
const field = 'min-h-11 w-full rounded-lg border border-ln-in bg-sf px-3 text-base font-normal text-ink';

function Cover({ b }: { b: Book }) {
  return <span aria-hidden className="grid h-28 w-20 flex-none content-between rounded-r-md rounded-l-sm border-l-4 border-black/25 p-2 text-[11px] leading-tight font-bold text-white" style={{ background: SPINE[(b.order - 1 + SPINE.length) % SPINE.length] }}><span className="line-clamp-4">{b.title}</span><span className="truncate font-normal opacity-90">{b.author}</span></span>;
}

export function Shelf({ t }: { t: Today }) {
  const books = shelf(t.books);
  const [edit, setEdit] = useState<Book | null>(null);
  const reading = books.filter((b) => b.status === 'lendo');
  const groups: [string, BookStatus[]][] = [['Próximos', ['pausado', 'quero']], ['Na estante', ['estante']], ['Já li', ['lido']]];
  const save = (b: Book) => { t.saveBook(b); setEdit(null); };
  const line = (b: Book) => {
    const about = b.approx ? 'cerca de ' : '';
    const pages = b.page ? `Página ${b.page}${b.pages ? ` de ${about}${b.pages}` : ''}` : b.pages ? `${b.approx ? '≈ ' : ''}${b.pages} páginas` : '';
    return [pages, b.page && b.pages ? `${b.approx ? '≈ ' : ''}${Math.round((b.page / b.pages) * 100)}%` : '', b.note].filter(Boolean).join(' · ');
  };

  return (
    <div className="grid gap-4">
      {reading.map((b) => (
        <Section key={b.id} title="Lendo agora">
          <div className="flex gap-4 p-4">
            <Cover b={b} />
            <div className="grid flex-1 content-start gap-2">
              <div><h3 className="text-xl font-bold">{b.title}</h3><p className="text-ink3">{b.author}</p></div>
              <p className="font-semibold">{line(b)}</p>
              {b.pages && b.page ? <ProgressBar value={(b.page / b.pages) * 100} label={`Progresso em ${b.title}`} /> : null}
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" onClick={() => { t.saveBook({ ...b, page: Math.min(b.pages && !b.approx ? b.pages : 9999, (b.page ?? 0) + 5) }); t.updateDay({ done: { ...t.rec.done, reading: true } }); t.toast('+5 páginas. Leitura de hoje feita.'); }}>Li 5 páginas</Button>
                <Button onClick={() => setEdit(b)}>Mudar página</Button>
              </div>
            </div>
          </div>
          <p className="border-t border-ln px-4 py-3 text-sm text-ink2">Com preguiça? Diga ao Claude “parei na página 40 do {b.title}” e ele atualiza aqui.</p>
        </Section>
      ))}
      {groups.map(([title, st]) => {
        const list = books.filter((b) => st.includes(b.status));
        if (!list.length) return null;
        return (
          <Section key={title} title={title} aside={<span className="text-ink3">{list.length}</span>}>
            <ul>{list.map((b) => {
              const [l, tone] = LABEL[b.status as keyof typeof LABEL];
              return <li key={b.id} className="border-t border-ln first:border-t-0"><button type="button" onClick={() => setEdit(b)} className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left hover:bg-sf2">
                <span aria-hidden className="h-11 w-3 rounded-sm" style={{ background: SPINE[(b.order - 1 + 8) % 8] }} />
                <span className="flex-1"><b className="block">{b.title}</b><span className="text-sm text-ink3">{[b.author, line(b)].filter(Boolean).join(' · ')}</span></span><Pill tone={tone}>{l}</Pill></button></li>;
            })}</ul>
          </Section>
        );
      })}
      <Button className="w-fit" onClick={() => setEdit({ id: `livro-${Date.now().toString(36)}`, title: '', author: '', status: 'quero', order: books.length + 1 })}>+ Adicionar livro</Button>
      <Dialog open={!!edit} onClose={() => setEdit(null)} title={edit?.title || 'Novo livro'}>
        {edit && (
          <form className="grid gap-3" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const n = (k: string) => { const v = Number(f.get(k)); return v > 0 ? Math.round(v) : undefined; };
            save({ ...edit, approx: edit.approx && n('pages') === edit.pages, title: String(f.get('title')).trim(), author: String(f.get('author')).trim(), status: f.get('status') as BookStatus, page: n('page'), pages: n('pages'), note: String(f.get('note')).trim() || undefined });
          }}>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-semibold text-ink2">Página atual<input name="page" type="number" min="0" defaultValue={edit.page ?? ''} className={field} /></label>
              <label className="grid gap-1 font-semibold text-ink2">Total de páginas<input name="pages" type="number" min="1" defaultValue={edit.pages ?? ''} className={field} /></label>
            </div>
            <label className="grid gap-1 font-semibold text-ink2">Situação<select name="status" defaultValue={edit.status} className={field}>{Object.entries(LABEL).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></label>
            <label className="grid gap-1 font-semibold text-ink2">Título<input name="title" required defaultValue={edit.title} className={field} /></label>
            <label className="grid gap-1 font-semibold text-ink2">Autor<input name="author" defaultValue={edit.author} className={field} /></label>
            <label className="grid gap-1 font-semibold text-ink2">Anotação<input name="note" defaultValue={edit.note ?? ''} placeholder="Ex.: capítulo 7" className={field} /></label>
            <div className="flex justify-between gap-2">
              <Button variant="ghost" onClick={() => save({ ...edit, status: 'removido' })}>Tirar da estante</Button>
              <Button variant="primary" type="submit">Salvar</Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
