import type { Book, BookStatus } from '@/lib/types';

const b = (order: number, id: string, title: string, author: string, status: BookStatus, x: Partial<Book> = {}): Book => ({ id, title, author, status, order, ...x });

/** Starting shelf. Saved changes (by id) win over this list. */
export const BOOKS: Book[] = [
  b(1, 'meditacoes', 'Meditações', 'Marco Aurélio', 'lendo', { page: 25, note: 'Livro 4' }),
  b(2, 'falar-bem', 'Como Falar Bem e Ficar Rico', '', 'quero'),
  b(3, 'psicologia-financeira', 'A Psicologia Financeira', 'Morgan Housel', 'pausado', { note: 'Por volta do capítulo 7' }),
  b(4, 'kobe', 'Kobe Bryant', '', 'quero'),
  b(5, 'codigo-limpo', 'Código Limpo', 'Robert C. Martin', 'quero'),
  b(6, 'arte-da-guerra', 'A Arte da Guerra', 'Sun Tzu', 'quero'),
  b(7, 'mente-milionaria', 'Os Segredos da Mente Milionária', 'T. Harv Eker', 'quero'),
  b(8, 'tecnicas-de-invasao', 'Técnicas de Invasão', '', 'quero'),
];

export function shelf(saved: Record<string, Book>): Book[] {
  const seed = Object.fromEntries(BOOKS.map((x) => [x.id, x]));
  return Object.values({ ...seed, ...Object.fromEntries(Object.entries(saved).map(([id, x]) => [id, { ...seed[id], ...x, id }])) })
    .filter((x) => x.status !== 'removido')
    .sort((a, z) => (a.order ?? 99) - (z.order ?? 99));
}
