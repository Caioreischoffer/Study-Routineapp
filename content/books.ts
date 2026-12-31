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

/** One line about each book, in our own words. */
export const ABOUT: Record<string, string> = {
  'meditacoes': 'Anotações que um imperador romano fez para si mesmo sobre disciplina, calma e o que está no nosso controle.',
  'falar-bem': 'Técnicas de oratória para perder o medo, prender a atenção e convencer.',
  'psicologia-financeira': 'Histórias curtas que mostram que lidar bem com dinheiro depende mais de comportamento do que de inteligência.',
  'kobe': 'Lições da carreira de Kobe Bryant sobre treino, foco e vontade de melhorar. Está em inglês.',
  'codigo-limpo': 'Como escrever código fácil de ler, testar e mudar, com exemplos em Java.',
  'arte-da-guerra': 'Estratégia chinesa antiga: conhecer a si e ao adversário e vencer com o menor esforço.',
  'mente-milionaria': 'Como as crenças que você tem sobre dinheiro influenciam seus resultados.',
  'tecnicas-de-invasao': 'Introdução prática à segurança ofensiva: como os ataques funcionam e onde os sistemas falham.',
  'monge-executivo': 'Um executivo em crise aprende, num mosteiro, que liderar é servir.',
  'revolucao-dos-bichos': 'Animais tomam a fazenda em busca de igualdade, e o poder muda tudo. Uma fábula política curta.',
  'pai-rico': 'Compara duas visões sobre dinheiro e explica a diferença entre ativo e passivo.',
  'filho-rico': 'Conselhos de um investidor ao filho sobre dinheiro, trabalho e vida.',
  'leis-do-sucesso': 'As ideias de Napoleon Hill sobre propósito, hábito e persistência, em versão atual.',
  'investidor-inteligente': 'O clássico sobre investir com paciência e margem de segurança. Denso, bom para ler aos poucos.',
  '1808': 'A fuga da corte portuguesa para o Brasil e como ela transformou o país.',
  '1822': 'Os bastidores da Independência e os riscos de tudo dar errado.',
  '1889': 'O fim do Império e a Proclamação da República.',
  'cpp-embarcados': 'C++ moderno para programar microcontroladores e outros dispositivos.',
};

/** Books with a photo of their real spine in public/livros. */
export const hasSpine = (id: string) => id in ABOUT;
