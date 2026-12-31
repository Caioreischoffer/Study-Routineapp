import type { Book, BookStatus } from '@/lib/types';

const b = (order: number, id: string, title: string, author: string, status: BookStatus, x: Partial<Book> = {}): Book => ({ id, title, author, status, order, ...x });

/** Starting shelf, from photos of the real one. Page totals are from the publisher or shop listing of each edition. Saved changes (by id) win. */
export const BOOKS: Book[] = [
  b(1, 'meditacoes', 'Meditações', 'Marco Aurélio', 'lendo', { page: 25, pages: 128, approx: true, note: 'Livro 4' }),
  b(2, 'falar-bem', 'Como Falar Bem e Ficar Rico', 'Giovanni Begossi', 'quero', { pages: 224 }),
  b(3, 'psicologia-financeira', 'A Psicologia Financeira', 'Morgan Housel', 'pausado', { pages: 304, note: 'Por volta do capítulo 7' }),
  b(4, 'kobe', 'Kobe: Life Lessons from a Legend', 'Nelson Peña', 'quero', { pages: 144 }),
  b(5, 'codigo-limpo', 'Código Limpo', 'Robert C. Martin', 'quero', { pages: 456 }),
  b(6, 'arte-da-guerra', 'A Arte da Guerra', 'Sun Tzu', 'quero', { pages: 157, approx: true }),
  b(7, 'mente-milionaria', 'Os Segredos da Mente Milionária', 'T. Harv Eker', 'quero', { pages: 176 }),
  b(8, 'tecnicas-de-invasao', 'Técnicas de Invasão', 'Bruno Fraga', 'quero', { pages: 296 }),
  b(9, 'monge-executivo', 'O Monge e o Executivo', 'James C. Hunter', 'estante', { pages: 144 }),
  b(10, 'revolucao-dos-bichos', 'A Revolução dos Bichos', 'George Orwell', 'estante', { pages: 152 }),
  b(11, 'pai-rico', 'Pai Rico, Pai Pobre', 'Robert Kiyosaki e Sharon Lechter', 'estante', { pages: 186 }),
  b(12, 'filho-rico', 'O Filho Rico', 'Felipe Miranda e Ricardo Mioto', 'estante', { pages: 208 }),
  b(13, 'leis-do-sucesso', 'As 16 Leis do Sucesso', 'Jacob Petry e Napoleon Hill', 'estante', { pages: 304 }),
  b(14, 'investidor-inteligente', 'O Investidor Inteligente', 'Benjamin Graham', 'estante', { pages: 672, approx: true }),
  b(15, '1808', '1808', 'Laurentino Gomes', 'estante', { pages: 384 }),
  b(16, '1822', '1822', 'Laurentino Gomes', 'estante', { pages: 376 }),
  b(17, '1889', '1889', 'Laurentino Gomes', 'estante', { pages: 416 }),
  b(18, 'cpp-embarcados', 'C++ em Sistemas Embarcados', 'Amar Mahmutbegović', 'estante', { pages: 328 }),
];

export function shelf(saved: Record<string, Book>): Book[] {
  const seed = Object.fromEntries(BOOKS.map((x) => [x.id, x]));
  return Object.values({ ...seed, ...Object.fromEntries(Object.entries(saved).map(([id, x]) => [id, { ...seed[id], ...x, id }])) })
    .filter((x) => x.status !== 'removido')
    .sort((a, z) => (a.order ?? 99) - (z.order ?? 99));
}
