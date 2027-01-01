import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WORKOUT_WEEK } from '@/content/workouts';
import { dayOfYear, levelOf, QUOTES, SCENES } from '@/lib/inicio';
import { emptyDay } from '@/lib/store/types';
import { tell } from '@/lib/tell';
import { scheduleFor } from '@/lib/today';

const MON = new Date(2027, 0, 4, 16, 0);
let n = 0;
const say = (text: string, page: number | undefined = 25, rec = emptyDay('2027-01-04')) => tell(text, { rec, blocks: scheduleFor(MON, emptyDay('2027-01-04'), { uni: false }), now: MON, page, id: () => `x${++n}` });

describe('tell', () => {
  it('checks what was done', () => {
    expect(say('treinei e meditei').patch).toMatchObject({ training: true, done: { meditation: true } });
    expect(say('Almocei, jantei. Tomei café da manhã').patch.meals).toEqual({ lunch: true, dinner: true, breakfast: true });
    expect(say('me alonguei').patch.mobility).toEqual({ am: false, pm: true });
    expect(say('fui pra academia').patch.training).toBe(true);
  });
  it('adds up water in every unit', () => {
    expect(say('bebi 500 ml').patch.water).toBe(500);
    expect(say('bebi 1,5 litro de água').patch.water).toBe(1500);
    expect(say('2 copos de água, tomei uma garrafa de água').patch.water).toBe(900);
    expect(say('bebi meio litro', 1, { ...emptyDay('x'), water: 300 }).patch.water).toBe(800);
    expect(say('tomei 1 copo de suco').patch.water).toBeUndefined();
  });
  it('moves the book', () => {
    expect(say('li até a página 40')).toMatchObject({ page: 40, patch: { done: { reading: true } } });
    expect(say('li 10 páginas').page).toBe(35);
    expect(say('li um pouco').page).toBeUndefined();
  });
  it('puts plans at their time and never loses the rest', () => {
    expect(say('dentista às 15h').patch.extras).toMatchObject([{ t: 'Dentista', at: '15:00', done: false }]);
    expect(say('Reunião com o João às 9:30').patch.extras).toMatchObject([{ t: 'Reunião com o João', at: '09:30' }]);
    expect(say('comprar pão').patch.extras).toMatchObject([{ t: 'Comprar pão', done: false }]);
    expect(say('treino às 8h').patch.training).toBeUndefined();
    expect(say('pagar 2,50 ao Zé').patch.extras?.[0].t).toBe('Pagar 2,50 ao Zé');
  });
  it('logs focus and ignores an empty box', () => {
    expect(say('estudei 50 min').patch.focus).toBe(50);
    expect(say('  , ').patch).toEqual({});
  });
});

describe('home', () => {
  it('counts the days of the year', () => {
    expect(dayOfYear(new Date(2026, 11, 31))).toEqual({ n: 365, of: 365 });
    expect(dayOfYear(new Date(2028, 11, 31, 23)).of).toBe(366);
  });
  it('levels up every 200 points', () => {
    expect(levelOf(0)).toMatchObject({ level: 1, left: 200 });
    expect(levelOf(450)).toMatchObject({ level: 3, left: 150 });
  });
  it('has every picture it asks for', () => {
    const files = [...SCENES.flatMap((s) => [`cenas/${s.id}`, `cenas/${s.id}-p`]), ...[...Array(11).keys()].map((i) => `inicio/frasco-${i}`), ...[...Array(13).keys()].map((i) => `inicio/ampulheta-${i}`), ...['muay', 'descanso', ...WORKOUT_WEEK.flatMap((w) => w?.id ?? [])].map((x) => `3d/corpo-${x}`)];
    for (const o of ['livros', 'halter', 'tigela', 'vela', 'trofeu', 'sino', 'cartas', 'calendario', 'engrenagem', 'corpo-push', 'corpo-descanso']) expect(existsSync(`public/3d/${o}.webm`), o).toBe(true);
    for (const f of files) expect(existsSync(`public/${f}.webp`), f).toBe(true);
    expect(QUOTES).toHaveLength(7);
  });
});
