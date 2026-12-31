'use client';
import { useState } from 'react';
import { DayList } from '@/components/hoje/DayList';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { addDays, DIAS, iso, MESES, mondayOf, parseIso, shortDate, toMinutes, weekdayIndex } from '@/lib/date';
import { CATEGORIES, colorOf, donePatch } from '@/lib/habits';
import { weekDates } from '@/lib/routine2027';
import { scheduleFor } from '@/lib/today';
import { useToday } from '@/lib/use-today';

const FROM = 6 * 60;
const SPAN = 17 * 60;

/** The week as coloured columns; tap a day to see it and tick what was left. */
export default function CalendarioPage() {
  const t = useToday();
  const [sel, setSel] = useState(t.today);
  const d = parseIso(sel);
  const dates = weekDates(d);
  const rec = t.day(sel);
  const blocks = scheduleFor(d, rec, t.settings);
  const wk = t.week.id === iso(mondayOf(d)) ? t.week : (t.weeks[iso(mondayOf(d))] ?? null);
  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] font-bold md:text-[34px]">{MESES[d.getMonth()].replace(/^./, (c) => c.toUpperCase())} de {d.getFullYear()}</h1>
        <div className="flex gap-2">
          <Button aria-label="Semana anterior" onClick={() => setSel(iso(addDays(d, -7)))}>←</Button>
          <Button onClick={() => setSel(t.today)}>Hoje</Button>
          <Button aria-label="Próxima semana" onClick={() => setSel(iso(addDays(d, 7)))}>→</Button>
        </div>
      </header>
      <div className="rounded-xl border border-ln bg-sf p-3">
        <div className="grid grid-cols-[34px_repeat(7,1fr)] gap-1">
          <span />
          {dates.map((x, i) => (
            <button key={x} type="button" aria-pressed={x === sel} aria-label={`${DIAS[i]}, ${shortDate(parseIso(x))}`} onClick={() => setSel(x)}
              className={`min-h-14 rounded-lg text-center leading-tight ${x === sel ? 'bg-pri-btn text-pri-on' : x === t.today ? 'bg-pri-bg text-pri-tx' : 'hover:bg-sf2'}`}>
              <span className="block text-xs">{DIAS[i].slice(0, 3)}</span><b>{parseIso(x).getDate()}</b>
            </button>
          ))}
          <div aria-hidden className="relative h-[420px] text-[11px] text-ink3">
            {[6, 9, 12, 15, 18, 21].map((h) => <span key={h} className="absolute" style={{ top: `${((h * 60 - FROM) / SPAN) * 100}%` }}>{h}h</span>)}
          </div>
          {dates.map((x) => (
            <button key={x} type="button" tabIndex={-1} aria-hidden onClick={() => setSel(x)} className="relative h-[420px] overflow-hidden rounded-md bg-sf2">
              {scheduleFor(parseIso(x), t.day(x), t.settings).filter((b) => !['sleep', 'wake', 'winddown'].includes(b.kind)).map((b) => (
                <span key={b.key} className="absolute inset-x-0.5 rounded-sm" style={{ top: `${((toMinutes(b.start) - FROM) / SPAN) * 100}%`, height: `calc(${((toMinutes(b.end) - toMinutes(b.start)) / SPAN) * 100}% - 1px)`, background: colorOf(b), opacity: b.kind === 'free' || b.kind === 'errand' ? 0.35 : 0.9 }} />
              ))}
            </button>
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {CATEGORIES.map((c) => <li key={c.id} className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-sm" style={{ background: c.color }} />{c.label}</li>)}
        </ul>
      </div>
      <Section title={`${DIAS[weekdayIndex(d)]}, ${shortDate(d)}`}>
        <DayList blocks={blocks} current={null} next={null} rec={rec} study={wk?.days[weekdayIndex(d)].tasks ?? []}
          onCheck={sel <= t.today ? (b, on) => t.saveDay({ ...rec, ...donePatch(b, rec, on) }) : undefined} />
      </Section>
    </div>
  );
}
