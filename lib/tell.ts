import type { Block } from './schedule';
import { counts, donePatch } from './habits';
import type { DayRecord, Extra } from './store/types';

/** Glass and bottle sizes used when only the count is given. */
export const COPO = 200;
export const GARRAFA = 500;

export type Told = { patch: Partial<DayRecord>; page?: number; said: string[] };

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const NUM: Record<string, number> = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, meio: 0.5, meia: 0.5 };
const num = (s: string) => NUM[s] ?? Number(s.replace('·', '.'));
const N = '(\\d+(?:·\\d+)?|um|uma|dois|duas|tres|quatro|cinco|seis|meio|meia)';

/** What a sentence says was done → the block it checks. Past tense only: "treino às 8" is a plan. */
const DID: [RegExp, (b: Block, hour: number) => boolean][] = [
  [/\b(treinei|malhei|fui (a|na|para a|pra) academia|fiz (o )?treino)\b/, (b) => b.kind === 'training'],
  [/\b(meditei|fiz (a )?meditacao)\b/, (b) => b.kind === 'meditation'],
  [/\b(alonguei|me alonguei|fiz (o )?alongamento)\b/, (b, h) => b.key === (h < 15 ? 'mob_am' : 'mob_pm')],
  [/\b(lutei|fui (no|ao|pro) muay|fiz muay|treinei muay)\b/, (b) => b.kind === 'muay'],
  [/\balmocei\b/, (b) => b.key === 'lunch'],
  [/\bjantei\b/, (b) => b.key === 'dinner'],
  [/\b(tomei (o )?cafe da manha|tomei cafe)\b/, (b) => b.key === 'breakfast'],
  [/\b(lanchei|fiz (o )?lanche)\b/, (b, h) => b.key === (h < 12 ? 'snack_am' : h < 19 ? 'snack_pre' : 'snack_pm')],
  [/\b(escrevi|fiz) (no |o |meu )*diario\b/, (b) => b.kind === 'journal'],
  [/\b(li|fiz (a )?leitura)\b/, (b) => b.kind === 'reading'],
];

const hhmm = (h: number, m: number) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Reads everyday sentences on the device, without AI: "treinei, bebi 500 ml, li até a página 40, dentista às 15h".
 * What it does not understand becomes an item on today's list, so nothing typed is lost.
 */
export function tell(text: string, ctx: { rec: DayRecord; blocks: Block[]; now: Date; page?: number; id: () => string }): Told {
  let rec = ctx.rec;
  let patch: Partial<DayRecord> = {};
  const said: string[] = [];
  const out: Told = { patch, said };
  const put = (p: Partial<DayRecord>) => { rec = { ...rec, ...p }; patch = { ...patch, ...p }; };
  const extra = (e: Extra) => put({ extras: [...(rec.extras ?? []), e] });
  const parts = text.replace(/(\d)[.,](\d)/g, '$1·$2').split(/[,;\n.!]+|\s+e\s+(?!meia?\b)/i).map((s) => s.trim()).filter(Boolean);

  for (const raw of parts) {
    const s = plain(raw);
    const water = s.match(new RegExp(`${N}\\s*(ml|l|litros?|copos?|garrafas?|garrafinhas?)\\b`));
    if (water && /\b(agua|bebi|tomei)\b/.test(s) && !/\b(cafe|suco|leite|cerveja|refri\w*|whey|cha)\b/.test(s)) {
      const u = water[2];
      const ml = Math.round(num(water[1]) * (u === 'ml' ? 1 : u.startsWith('l') ? 1000 : u.startsWith('c') ? COPO : GARRAFA));
      if (ml > 0 && ml <= 5000) { put({ water: (rec.water ?? 0) + ml }); said.push(`+${ml} ml de água`); continue; }
    }
    const focus = s.match(/(\d+)\s*(min|minutos?|h|horas?)\b/);
    if (focus && /\b(estudei|foquei|foco)\b/.test(s)) {
      const min = Number(focus[1]) * (focus[2].startsWith('h') ? 60 : 1);
      if (min > 0 && min <= 720) { put({ focus: (rec.focus ?? 0) + min }); said.push(`+${min} min de foco`); continue; }
    }
    const hour = ctx.now.getHours();
    const did = DID.find(([re]) => re.test(s));
    if (did) {
      const page = s.match(/\b(?:pagina|pag|pg)\s*(\d+)/) ?? null;
      const more = s.match(/\b(\d+)\s*(?:paginas?|pags?|pg)\b/);
      const isReading = did[0].source.includes('leitura');
      if (isReading && ctx.page !== undefined && (page || more)) {
        out.page = page ? Number(page[1]) : (out.page ?? ctx.page) + Number(more![1]);
        said.push(`Página ${out.page}`);
      }
      const b = ctx.blocks.find((x) => did[1](x, hour));
      if (b) { put(donePatch(b, rec, true)); if (counts(b) || b.key === 'snack_pm') said.push(`✓ ${b.title}`); continue; }
      if (isReading && out.page !== undefined) continue;
      extra({ id: ctx.id(), t: cap(raw.replace('·', ',')), done: true });
      said.push(`✓ ${cap(raw)}`);
      continue;
    }
    const at = s.match(/\b(?:as|a partir das|das)\s+(\d{1,2})(?:\s*(?:h|:|hrs?|horas?)\s*(\d{2})?)?\b|\b(\d{1,2})\s*(?:h|:)\s*(\d{2})?\b/);
    const h = at ? Number(at[1] ?? at[3]) : NaN;
    const m = at ? Number(at[2] ?? at[4] ?? 0) : 0;
    if (at && h < 24 && m < 60) {
      // Accents are single letters once normalised, so positions in `s` and `raw` match.
      const title = (raw.normalize('NFC').slice(0, at.index) + raw.normalize('NFC').slice(at.index! + at[0].length)).replace(/\s+/g, ' ').trim() || 'Compromisso';
      extra({ id: ctx.id(), t: cap(title), at: hhmm(h, m), done: false });
      said.push(`${hhmm(h, m)} ${cap(title)}`);
      continue;
    }
    extra({ id: ctx.id(), t: cap(raw.replace('·', ',')), done: false });
    said.push(`Na lista de hoje: ${cap(raw.replace('·', ','))}`);
  }
  out.patch = patch;
  return out;
}
