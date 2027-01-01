import { addDays, iso, parseIso, weekdayIndex } from './date';
import { dayProgress } from './habits';
import type { DayRecord } from './store/types';
import { scheduleFor } from './today';
import type { Settings, Week } from './types';

export function dayOfYear(d: Date) {
  const y = d.getFullYear();
  const at = (a: Date) => Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  return { n: Math.round((at(d) - at(new Date(y, 0, 1))) / 864e5) + 1, of: new Date(y, 1, 29).getMonth() === 1 ? 366 : 365 };
}

/** 10 points per finished task of the day, 1 per 5 minutes of focus. Each level takes 200. */
export const PER_LEVEL = 200;
export function levelOf(xp: number) {
  return { level: Math.floor(xp / PER_LEVEL) + 1, pct: ((xp % PER_LEVEL) / PER_LEVEL) * 100, left: PER_LEVEL - (xp % PER_LEVEL) };
}
export function totalXp(x: { days: Record<string, DayRecord>; weeks: Record<string, Week>; settings: Settings; today: string }) {
  const dates = new Set(Object.keys(x.days));
  for (const id of Object.keys(x.weeks)) for (let i = 0; i < 7; i++) dates.add(iso(addDays(parseIso(id), i)));
  let xp = 0;
  for (const d of dates) {
    if (d > x.today) continue;
    const date = parseIso(d);
    const i = weekdayIndex(date);
    const rec = x.days[d] ?? { date: d, variant: 'default' as const, edits: {}, meals: {}, training: false, mobility: { am: false, pm: false } };
    const study = x.weeks[iso(addDays(date, -i))]?.days[i]?.tasks ?? [];
    xp += dayProgress(scheduleFor(date, rec, x.settings), rec, study).done * 10 + Math.floor((rec.focus ?? 0) / 5);
  }
  return xp;
}

/** Public-domain paintings behind the app; each one sets the accent colour (app/globals.css). */
export const SCENES = [
  { id: 'crepusculo', acc: '#ffb98a', name: 'Crepúsculo', by: 'Frederic Edwin Church, 1860', at: '62% 30%' },
  { id: 'onda', acc: '#ffc65c', name: 'A nona onda', by: 'Ivan Aivazovsky, 1850', at: '50% 40%' },
  { id: 'serra', acc: '#f0cf95', name: 'Serra Nevada', by: 'Albert Bierstadt, 1868', at: '60% 40%' },
  { id: 'vesuvio', acc: '#ffa882', name: 'Vesúvio', by: 'Albert Bierstadt, 1868', at: '50% 40%' },
  { id: 'imperio', acc: '#e8c98f', name: 'Império', by: 'Thomas Cole, 1836', at: '45% 40%' },
] as const;
export const sceneOf = (x?: string) => SCENES.find((s) => s.id === x) ?? SCENES[0];

/** One per weekday, in our own translation of public-domain authors. */
export const QUOTES: [text: string, by: string, use: string][] = [
  ['Uma jornada de mil li começa com um único passo.', 'Lao Zi, Tao Te Ching 64', 'Falhou um dia? O próximo passo é do mesmo tamanho do primeiro.'],
  ['Enquanto adiamos, a vida passa.', 'Sêneca, Cartas a Lucílio 1', 'Comece pela tarefa de agora, mesmo que por 5 minutos.'],
  ['O que impede a ação faz a ação avançar. O que está no caminho vira caminho.', 'Marco Aurélio, Meditações V.20', 'Travou num exercício? É ali que você está aprendendo.'],
  ['Sofremos mais na imaginação do que na realidade.', 'Sêneca, Cartas a Lucílio 13', 'Abra a tarefa difícil. Ela costuma ser menor por dentro.'],
  ['A alma se tinge com a cor dos seus pensamentos.', 'Marco Aurélio, Meditações V.16', 'Escreva no diário uma coisa que deu certo hoje.'],
  ['Não são as coisas que perturbam as pessoas, mas o juízo que fazem delas.', 'Epicteto, Manual 5', 'Separe o que aconteceu do que você achou sobre o que aconteceu.'],
  ['Não aja como se fosse viver dez mil anos.', 'Marco Aurélio, Meditações IV.17', 'Escolha a única coisa que precisa acontecer nesta semana.'],
];
