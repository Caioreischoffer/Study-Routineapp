import { describe, expect, it } from 'vitest';
import { toMinutes } from '@/lib/date';
import { currentBlock, effectiveSchedule, type Block } from '@/lib/schedule';

const WED = new Date(2026, 11, 16);
const SUN = new Date(2026, 11, 20);
const at = (d: Date, hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
};
const find = (b: Block[], key: string) => b.find((x) => x.key === key);
const overlaps = (a: Block, b: Block) =>
  toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);

describe('effectiveSchedule', () => {
  it('uses the default times on a weekday', () => {
    const b = effectiveSchedule(WED, {});
    expect(find(b, 'training')?.start).toBe('15:30');
    expect(find(b, 'snack_pre')?.start).toBe('14:45');
    expect(find(b, 'lunch')?.start).toBe('12:30');
    expect(find(b, 'wake')?.start).toBe('06:30');
    expect(find(b, 'sleep')?.start).toBe('22:30');
    const starts = b.map((x) => toMinutes(x.start));
    expect(starts).toEqual([...starts].sort((x, y) => x - y));
  });

  it('has no training and no pre-workout snack on Sunday', () => {
    const b = effectiveSchedule(SUN, {});
    expect(b.some((x) => x.kind === 'training')).toBe(false);
    expect(find(b, 'snack_pre')).toBeUndefined();
  });

  it('moves training to the morning and study to the afternoon', () => {
    const b = effectiveSchedule(WED, { variant: 'morning_training' });
    const training = find(b, 'training')!;
    const study = find(b, 'study')!;
    expect(training.start).toBe('07:30');
    expect(study.start).toBe('13:30');
    expect(study.end).toBe('17:00');
    expect(find(b, 'snack_pre')?.start).toBe('06:45');
    expect(toMinutes(find(b, 'mob_am')!.start)).toBeGreaterThanOrEqual(toMinutes(training.end));
    expect(overlaps(study, training)).toBe(false);
  });

  it('moves the anchored pre-workout snack when training is edited for today', () => {
    const b = effectiveSchedule(WED, { variant: 'morning_training', edits: { training: { start: '09:00' } } });
    expect(find(b, 'training')?.start).toBe('09:00');
    expect(find(b, 'training')?.end).toBe('10:30');
    expect(find(b, 'snack_pre')?.start).toBe('08:15');
  });

  it('applies a today-only edit to a meal', () => {
    const b = effectiveSchedule(WED, { edits: { lunch: { start: '13:00' } } });
    expect(find(b, 'lunch')?.start).toBe('13:00');
    expect(find(b, 'lunch')?.end).toBe('13:30');
  });

  it('removes training for no_training and study for a free day', () => {
    const nt = effectiveSchedule(WED, { variant: 'no_training' });
    expect(find(nt, 'training')).toBeUndefined();
    expect(find(nt, 'snack_pre')).toBeUndefined();
    const free = effectiveSchedule(WED, { variant: 'free' });
    expect(find(free, 'study')).toBeUndefined();
  });

  it('uses custom defaults when given', () => {
    const defaults = effectiveSchedule(WED, {}).map((x) => (x.key === 'lunch' ? { ...x, start: '13:00', end: '13:30' } : x));
    expect(find(effectiveSchedule(WED, { defaults }), 'lunch')?.start).toBe('13:00');
  });

  it('names training with the given title', () => {
    expect(find(effectiveSchedule(WED, { trainingTitle: 'Kickboxing' }), 'training')?.title).toBe('Treino: Kickboxing');
  });
});

describe('currentBlock', () => {
  const day = effectiveSchedule(WED, {});
  it('returns no current block before waking up', () => {
    const r = currentBlock(day, at(WED, '05:00'));
    expect(r.current).toBeNull();
    expect(r.next?.key).toBe('wake');
  });
  it('returns sleep late at night with nothing next', () => {
    const r = currentBlock(day, at(WED, '23:30'));
    expect(r.current?.key).toBe('sleep');
    expect(r.next).toBeNull();
  });
  it('returns study in the middle of the study block', () => {
    const r = currentBlock(day, at(WED, '09:10'));
    expect(r.current?.key).toBe('study');
    expect(r.next?.key).toBe('snack_am');
  });
  it('prefers the snack while it is happening inside study', () => {
    expect(currentBlock(day, at(WED, '10:20')).current?.key).toBe('snack_am');
  });
});
