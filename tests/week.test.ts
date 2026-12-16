import { describe, expect, it } from 'vitest';
import type { Course, Week } from '@/lib/types';
import { SEED_COURSES, assignLessons, dayStatus, templateWeek, weekPercent } from '@/lib/week';

const cs50 = (n: number, doneUpTo = -1): Course => ({
  id: 'cs50p', name: 'CS50P', plat: 'edX', st: 'ativo', o: 1,
  aulas: Array.from({ length: n }, (_, i) => ({ t: `Aula ${i}`, done: i <= doneUpTo })), prat: [],
});

describe('templateWeek', () => {
  it('sets the focus of each day', () => {
    const w = templateWeek('2026-12-14', false);
    expect(w.days).toHaveLength(7);
    expect(w.days[0].f).toBe('Python');
    expect(w.days[4].f).toBe('Revisão');
    expect(w.planned).toBe(false);
  });
  it('uses college tasks when classes are on', () => {
    expect(templateWeek('2026-12-14', true).days[0].tasks.some((t) => t.t.includes('Faculdade'))).toBe(true);
  });
  it('gives every task a kind and independent copies', () => {
    const w = templateWeek('2026-12-14', false);
    expect(w.days.flatMap((d) => d.tasks).every((t) => t.kind)).toBe(true);
    w.days[0].tasks[0].done = true;
    expect(w.days[2].tasks[0].done).toBe(false);
  });
});

describe('assignLessons', () => {
  it('gives consecutive lessons to the lesson tasks of a week', () => {
    const w = assignLessons(templateWeek('2026-12-14', false), [cs50(5)]);
    const lessons = w.days.flatMap((d) => d.tasks).filter((t) => t.c === 'cs50p' && t.q === 'aulas');
    expect(lessons.map((t) => t.view.lessonIndex)).toEqual([0, 1]);
    expect(lessons[0].view.title).toBe('Aula 0');
    expect(lessons[0].view.source).toBe('CS50P');
    expect(lessons[0].view.progress).toBe('0 de 5');
  });
  it('keeps the stored lesson of a done task', () => {
    const w = templateWeek('2026-12-14', false);
    const t = w.days[0].tasks.find((x) => x.q === 'aulas')!;
    t.done = true; t.li = 3;
    const a = assignLessons(w, [cs50(5, -1)]);
    expect(a.days[0].tasks.find((x) => x.q === 'aulas')!.view.title).toBe('Aula 3');
  });
  it('says the list is finished when every lesson is done', () => {
    const a = assignLessons(templateWeek('2026-12-14', false), [cs50(2, 1)]);
    expect(a.days[0].tasks.find((x) => x.q === 'aulas')!.view.title).toBe('lista concluída');
  });
  it('falls back to the task text without a course', () => {
    const a = assignLessons(templateWeek('2026-12-14', false), []);
    expect(a.days[0].tasks.find((x) => x.q === 'aulas')!.view.title).toBe('CS50P: 1 aula com anotações');
  });
  it('takes the lesson url from the content lookup', () => {
    const a = assignLessons(templateWeek('2026-12-14', false), [cs50(5)], (id, i) => (id === 'cs50p' ? { url: `https://x/${i}` } : undefined));
    expect(a.days[0].tasks.find((x) => x.q === 'aulas')!.view.url).toBe('https://x/0');
  });
});

describe('weekPercent and dayStatus', () => {
  it('weights progress by minutes', () => {
    const w: Week = { id: 'x', planned: true, days: [{ f: '', life: {}, tasks: [{ t: 'a', m: 30, done: true }, { t: 'b', m: 90, done: false }] }] };
    expect(weekPercent(w)).toBe(25);
  });
  it('reports day status', () => {
    expect(dayStatus({ f: '', life: {}, tasks: [] })).toBe('empty');
    expect(dayStatus({ f: '', life: {}, tasks: [], off: true })).toBe('off');
    expect(dayStatus({ f: '', life: {}, tasks: [{ t: 'a', m: 1, done: true }] })).toBe('done');
    expect(dayStatus({ f: '', life: {}, tasks: [{ t: 'a', m: 1, done: true }, { t: 'b', m: 1, done: false }] })).toBe('partial');
    expect(dayStatus({ f: '', life: {}, tasks: [{ t: 'a', m: 1, done: false }] })).toBe('todo');
  });
  it('seeds the four courses the template links to', () => {
    expect(SEED_COURSES.map((c) => c.id)).toEqual(['cs50p', 'aws-aip', 'rds-web', 'ms-prof']);
  });
});

describe('v2 data', () => {
  it('strips the v2 " · " suffix from the task source', () => {
    const w = templateWeek('2026-12-14', false);
    w.days[0].tasks.forEach((t) => { if (t.p) t.p = `${t.p} · `; });
    const a = assignLessons(w, [cs50(3)]);
    expect(a.days[0].tasks.find((x) => x.q === 'aulas')!.view.source).toBe('CS50P');
  });
});

describe('assignment starts today', () => {
  it('gives today the next lesson even when an earlier day was skipped', () => {
    const a = assignLessons(templateWeek('2026-12-14', false), [cs50(5)], undefined, 2);
    expect(a.days[2].tasks.find((x) => x.q === 'aulas')!.view.lessonIndex).toBe(0);
    expect(a.days[0].tasks.find((x) => x.q === 'aulas')!.view.lessonIndex).toBe(1);
  });
});
