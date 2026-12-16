import { describe, expect, it } from 'vitest';
import { contentFor, guideForTask, TASK_KINDS } from '@/content';
import { cs50p } from '@/content/courses/cs50p';
import { TEMPLATES } from '@/content/guides/templates';
import type { Guide } from '@/content/types';

const solid = (g: Guide) => {
  expect(g.doThis.length).toBeGreaterThanOrEqual(2);
  expect(g.watchOut.length).toBeGreaterThanOrEqual(2);
  expect(g.example.title.trim()).not.toBe('');
  expect(g.example.body.trim()).not.toBe('');
};

describe('CS50P content', () => {
  it('has the ten weeks', () => {
    expect(cs50p.lessons).toHaveLength(10);
  });
  it('links every lecture and problem set to the official site', () => {
    cs50p.lessons.forEach((l, i) => {
      expect(l.url).toBe(`https://cs50.harvard.edu/python/2022/weeks/${i}/`);
      expect(l.practice?.url).toBe(i === 9 ? "https://cs50.harvard.edu/python/2022/project/" : `https://cs50.harvard.edu/python/2022/psets/${i}/`);
    });
  });
  it('has a solid guide for every lecture and problem set', () => {
    cs50p.lessons.forEach((l) => { solid(l.guide); solid(l.practice!.guide); });
  });
});

describe('guides', () => {
  it('has a template for every task kind', () => {
    expect(TASK_KINDS).toHaveLength(8);
    TASK_KINDS.forEach((k) => solid(TEMPLATES[k]));
  });
  it('uses the specific lesson guide when the course has one', () => {
    const g = guideForTask({ t: 'x', m: 90, done: false, kind: 'lesson', c: 'cs50p', q: 'aulas' }, contentFor('cs50p'), 2);
    expect(g).toBe(cs50p.lessons[2].guide);
    const p = guideForTask({ t: 'x', m: 50, done: false, kind: 'practice', c: 'cs50p', q: 'prat' }, contentFor('cs50p'), 2);
    expect(p).toBe(cs50p.lessons[2].practice!.guide);
  });
  it('falls back to the template by kind', () => {
    expect(guideForTask({ t: 'Revisar cartões', m: 15, done: false, kind: 'review' })).toBe(TEMPLATES.review);
    expect(guideForTask({ t: 'x', m: 15, done: false })).toBe(TEMPLATES.other);
    expect(guideForTask({ t: 'x', m: 90, done: false, kind: 'lesson', c: 'aws-aip', q: 'aulas' }, contentFor('aws-aip'), 0)).toBe(TEMPLATES.lesson);
  });
});
