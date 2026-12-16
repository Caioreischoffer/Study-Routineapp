import { describe, expect, it } from 'vitest';
import { computeStreak, studyResult, type DayResult } from '@/lib/streaks';

const map = (o: Record<string, DayResult>) => new Map(Object.entries(o));
// Fri 11, Sat 12, Sun 13, Mon 14, Tue 15 (today)
const TODAY = '2026-12-15';

describe('computeStreak', () => {
  it('skips off days and ignores an unfinished today', () => {
    const r = computeStreak(map({ '2026-12-11': 'done', '2026-12-12': 'off', '2026-12-13': 'off', '2026-12-14': 'done', '2026-12-15': 'pending' }), TODAY);
    expect(r.current).toBe(2);
  });
  it('breaks on a missed day', () => {
    const r = computeStreak(map({ '2026-12-11': 'done', '2026-12-12': 'missed', '2026-12-13': 'off', '2026-12-14': 'done', '2026-12-15': 'pending' }), TODAY);
    expect(r.current).toBe(1);
  });
  it('counts today once it is done', () => {
    const r = computeStreak(map({ '2026-12-13': 'done', '2026-12-14': 'done', '2026-12-15': 'done' }), TODAY);
    expect(r.current).toBe(3);
  });
  it('treats days with no record as missed', () => {
    const r = computeStreak(map({ '2026-12-12': 'done', '2026-12-14': 'done' }), TODAY);
    expect(r.current).toBe(1);
  });
  it('keeps the best run from history', () => {
    const r = computeStreak(map({ '2026-12-01': 'done', '2026-12-02': 'done', '2026-12-03': 'done', '2026-12-04': 'missed', '2026-12-14': 'done' }), TODAY);
    expect(r.best).toBe(3);
    expect(r.current).toBe(1);
  });
  it('lists the last seven days ending today', () => {
    const r = computeStreak(map({ '2026-12-14': 'done' }), TODAY);
    expect(r.lastSeven).toHaveLength(7);
    expect(r.lastSeven[6]).toEqual({ date: '2026-12-15', result: 'pending' });
    expect(r.lastSeven[5]).toEqual({ date: '2026-12-14', result: 'done' });
    expect(r.lastSeven[0].date).toBe('2026-12-09');
  });
});

describe('studyResult', () => {
  it('maps a study day to a result', () => {
    expect(studyResult(undefined)).toBe('off');
    expect(studyResult({ f: '', life: {}, tasks: [], off: true })).toBe('off');
    expect(studyResult({ f: '', life: {}, tasks: [] })).toBe('off');
    expect(studyResult({ f: '', life: {}, tasks: [{ t: 'a', m: 1, done: true }] })).toBe('done');
    expect(studyResult({ f: '', life: {}, tasks: [{ t: 'a', m: 1, done: false }] })).toBe('missed');
  });
});
