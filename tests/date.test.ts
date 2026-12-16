import { describe, expect, it } from 'vitest';
import { addDays, fromMinutes, iso, mondayOf, parseIso, toMinutes, weekdayIndex } from '@/lib/date';

describe('date helpers', () => {
  it('formats local dates as yyyy-mm-dd', () => {
    expect(iso(new Date(2026, 11, 16))).toBe('2026-12-16');
    expect(iso(new Date(2027, 0, 5))).toBe('2027-01-05');
  });
  it('parses back to a local date', () => {
    const d = parseIso('2026-12-16');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 16]);
  });
  it('uses Monday = 0 and Sunday = 6', () => {
    expect(weekdayIndex(new Date(2026, 11, 14))).toBe(0);
    expect(weekdayIndex(new Date(2026, 11, 20))).toBe(6);
  });
  it('finds the Monday of a Sunday as the previous Monday', () => {
    expect(iso(mondayOf(new Date(2026, 11, 20)))).toBe('2026-12-14');
  });
  it('adds days across months', () => {
    expect(iso(addDays(new Date(2026, 11, 30), 3))).toBe('2027-01-02');
  });
  it('converts times to minutes and back, including 24:00', () => {
    expect(toMinutes('06:30')).toBe(390);
    expect(toMinutes('24:00')).toBe(1440);
    expect(fromMinutes(390)).toBe('06:30');
    expect(fromMinutes(5)).toBe('00:05');
  });
});
