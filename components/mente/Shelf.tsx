'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Section } from '@/components/ui/Section';
import { ABOUT, hasSpine, shelf } from '@/content/books';
import type { Book, BookStatus } from '@/lib/types';
import type { Today } from '@/lib/use-today';

const LABEL: Record<Exclude<BookStatus, 'removido'>, string> = { lendo: 'Lendo', pausado: 'Pausado', quero: 'Quero ler', estante: 'Na estante', lido: 'Lido' };
const SPINE = ['#3f50c9', '#a63d2f', '#1f7a4c', '#8a5a14', '#6b3fa0', '#0b6b7d', '#a02c62', '#4b5563'];
const field = 'min-h-11 w-full rounded-lg border border-ln-in bg-sf px-3 text-base font-normal text-ink';

/** The real spine, lying flat like a book in a pile. */
function Spine({ b }: { b: Book }) {
  if (!hasSpine(b.id)) return <span className="flex min-h-12 w-full items-center rounded-md px-4 font-bold text-white" style={{ background: SPINE[(b.order - 1 + 8) % 8] }}>{b.title}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/livros/${b.id}.webp`} alt={b.title} className="block h-auto w-full rounded-md shadow-[0_2px_0_rgba(0,0,0,.35)]" />;
}

/** Cover (when photographed), spine, what it's about and where he stopped. */
function Preview({ b, line }: { b: Book; line: string }) {
  return (
    <span className="flex gap-4 text-left">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {b.cover && <img src={b.cover} alt={`Capa de ${b.title}`} className="h-40 w-auto flex-none rounded-md" />}
      <span className="grid min-w-0 flex-1 content-start gap-2">
        {!b.cover && <Spine b={b} />}
        <b className="text-lg leading-tight">{b.title}</b>
        <span className="text-ink2">{ABOUT[b.id] ?? b.author}</span>
        <span className="text-sm text-ink3">{line}</span>
      </span>
    </span>
  );
}

/** Shrinks a photo so it fits in the book's own record. */
async function smallPhoto(f: File): Promise<string> {
  const img = await createImageBitmap(f);
  const k = Math.min(1, 320 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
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
          <div className="grid max-w-2xl gap-3 p-4">
            <Preview b={b} line={line(b)} />
            {b.pages && b.page ? <ProgressBar value={(b.page / b.pages) * 100} label={`Progresso em ${b.title}`} /> : null}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="primary" className="min-h-12" onClick={() => { t.saveBook({ ...b, page: Math.min(b.pages && !b.approx ? b.pages : 9999, (b.page ?? 0) + 5) }); t.updateDay({ done: { ...t.rec.done, reading: true } }); t.toast('+5 páginas. Leitura de hoje feita.'); }}>Li 5 páginas</Button>
              <Button className="min-h-12" onClick={() => setEdit(b)}>Parei na página…</Button>
            </div>
          </div>
        </Section>
      ))}
      {groups.map(([title, st]) => {
        const list = books.filter((b) => st.includes(b.status));
        if (!list.length) return null;
        return (
          <Section key={title} title={title} aside={<span className="text-ink3">{list.length}</span>}>
            <ul className="grid max-w-2xl gap-1.5 p-3">{list.map((b) => (
              <li key={b.id} className="group relative">
                <button type="button" aria-label={b.title} onClick={() => setEdit(b)} className="block w-full transition-transform duration-200 hover:translate-x-2 focus-visible:translate-x-2"><Spine b={b} /></button>
                {/* Mouse only: phones open the same preview with a tap. */}
                <span aria-hidden className="peek pointer-events-none absolute top-full left-0 z-30 mt-2 hidden w-full rounded-2xl border border-ln bg-sf2 p-4 shadow-xl lg:top-1/2 lg:left-full lg:mt-0 lg:ml-5 lg:w-96 lg:-translate-y-1/2 [@media(hover:hover)]:group-hover:block"><Preview b={b} line={line(b)} /></span>
              </li>
            ))}</ul>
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
            <Preview b={edit} line={line(edit)} />
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-semibold text-ink2">Página atual<input name="page" type="number" min="0" defaultValue={edit.page ?? ''} className={field} /></label>
              <label className="grid gap-1 font-semibold text-ink2">Total de páginas<input name="pages" type="number" min="1" defaultValue={edit.pages ?? ''} className={field} /></label>
            </div>
            <label className="grid gap-1 font-semibold text-ink2">Situação<select name="status" defaultValue={edit.status} className={field}>{Object.entries(LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
            <details className="grid gap-3 rounded-lg border border-ln px-3"><summary className="min-h-11 cursor-pointer content-center font-semibold">Editar livro e capa</summary><div className="grid gap-3 pb-3">
            <label className="grid gap-1 font-semibold text-ink2">Foto da capa<input type="file" accept="image/*" className={`${field} py-2`} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const cover = await smallPhoto(f); setEdit((x) => x && { ...x, cover }); } catch { t.toast('Não consegui abrir essa foto.', true); } }} /></label>
            <label className="grid gap-1 font-semibold text-ink2">Título<input name="title" required defaultValue={edit.title} className={field} /></label>
            <label className="grid gap-1 font-semibold text-ink2">Autor<input name="author" defaultValue={edit.author} className={field} /></label>
            <label className="grid gap-1 font-semibold text-ink2">Anotação<input name="note" defaultValue={edit.note ?? ''} placeholder="Ex.: capítulo 7" className={field} /></label>
            </div></details>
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
