'use client';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { MoveVideo, useClips } from './MoveVideo';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { phasesOf, type MobilityRoutine, type Phase } from '@/content/mobility';

const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (s: number) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const SIDE = { left: 'Lado esquerdo', right: 'Lado direito' } as const;

type State = { idx: number; endAt: number; paused: number | null; done: boolean; now: number };
type Action = { type: 'tick' | 'skip' | 'back' | 'pause' | 'resume'; now: number };

/** End-time based: the countdown is always `endAt - Date.now()`, so throttled or missed ticks never drift. */
function reducer(phases: Phase[]) {
  const ms = (i: number) => phases[i].seconds * 1000;
  const jump = (s: State, idx: number, now: number): State => {
    if (idx >= phases.length) return { ...s, idx: phases.length - 1, done: true, paused: null, now };
    const i = Math.max(0, idx);
    return { ...s, idx: i, endAt: now + ms(i), paused: s.paused === null ? null : ms(i), now };
  };
  return (s: State, a: Action): State => {
    if (s.done) return s;
    switch (a.type) {
      case 'tick': {
        if (s.paused !== null) return s;
        let { idx, endAt } = s;
        while (a.now >= endAt) {
          idx++;
          if (idx >= phases.length) return { ...s, idx: phases.length - 1, done: true, now: a.now };
          endAt += ms(idx);
        }
        return { ...s, idx, endAt, now: a.now };
      }
      case 'skip':
        return jump(s, s.idx + 1, a.now);
      case 'back':
        return jump(s, s.idx - 1, a.now);
      case 'pause':
        return s.paused !== null ? s : { ...s, paused: Math.max(0, s.endAt - a.now), now: a.now };
      case 'resume':
        return s.paused === null ? s : { ...s, endAt: a.now + s.paused, paused: null, now: a.now };
    }
  };
}

type Ctx = AudioContext;
export function useBeeper(on: boolean) {
  const ctx = useRef<Ctx | null>(null);
  const onRef = useRef(on);
  onRef.current = on;
  useEffect(() => () => void (ctx.current as { close?: () => Promise<void> } | null)?.close?.().catch(() => {}), []);
  const tones = (freq: number, count: number, dur: number) => {
    if (!onRef.current) return;
    try {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return;
      ctx.current ??= new C();
      const c = ctx.current;
      if (c.state === 'suspended') void c.resume();
      for (let i = 0; i < count; i++) {
        const t = c.currentTime + i * (dur + 0.08);
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.15, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
      }
    } catch {
      /* sound is a bonus */
    }
  };
  const buzz = (p: number | number[]) => {
    try {
      navigator.vibrate?.(p);
    } catch {
      /* not supported */
    }
  };
  return {
    start: () => { tones(880, 1, 0.25); buzz(200); },
    stop: () => { tones(660, 2, 0.15); buzz([120, 80, 120]); },
    count: () => tones(520, 1, 0.08),
  };
}

/** Keeps the screen on while `active`; the browser drops the lock when the tab hides, so it is re-requested on return. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let live = true;
    const acquire = async () => {
      if (lock && !lock.released) return;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (live) lock = l;
        else void l.release().catch(() => {});
      } catch {
        /* denied or unsupported: the walkthrough still works */
      }
    };
    void acquire();
    const onVis = () => document.visibilityState === 'visible' && void acquire();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', onVis);
      void lock?.release().catch(() => {});
    };
  }, [active]);
}

/** Guided stretching walkthrough: one step at a time, with sound, vibration and the screen kept on. */
export function MobilityPlayer({ routine, onDone, onExit }: { routine: MobilityRoutine; onDone: () => void; onExit: () => void }) {
  const phases = useMemo(() => phasesOf(routine), [routine]);
  const reduce = useMemo(() => reducer(phases), [phases]);
  const [s, dispatch] = useReducer(reduce, undefined, (): State => {
    const now = Date.now();
    return { idx: 0, endAt: now + phases[0].seconds * 1000, paused: null, done: false, now };
  });
  const [sound, setSound] = useState(true);
  const beep = useBeeper(sound);
  const running = s.paused === null && !s.done;
  useWakeLock(running);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), 250);
    const onVis = () => document.visibilityState === 'visible' && dispatch({ type: 'tick', now: Date.now() });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [running]);

  const phase = phases[s.idx];
  const left = Math.max(0, Math.ceil((s.paused ?? s.endAt - s.now) / 1000));

  // Start/stop tones when the phase changes; finishing ends with the stop tone and onDone.
  const prev = useRef({ idx: 0, done: false });
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const p = prev.current;
    prev.current = { idx: s.idx, done: s.done };
    if (s.done && !p.done) {
      beep.stop();
      doneRef.current();
      return;
    }
    if (s.idx === p.idx) return;
    if (phase.kind === 'work') beep.start();
    else if (phases[p.idx]?.kind === 'work') beep.stop();
  }, [s.idx, s.done]);

  // 3-2-1 in the last seconds of every phase.
  const counted = useRef('');
  useEffect(() => {
    const key = `${s.idx}:${left}`;
    if (!running || left < 1 || left > 3 || counted.current === key) return;
    counted.current = key;
    beep.count();
  }, [left, s.idx, running]);

  const total = useMemo(() => phases.reduce((n, p) => n + p.seconds, 0), [phases]);
  const before = phases.slice(0, s.idx).reduce((n, p) => n + p.seconds, 0);
  const progress = s.done ? 100 : ((before + phase.seconds - left) / total) * 100;

  const step = phase.kind === 'work' ? phase.step : phase.next;
  const stepNo = routine.steps.indexOf(step) + 1;
  const nextWork = phases.slice(s.idx + 1).find((p) => p.kind === 'work');
  const nextLabel =
    phase.kind === 'rest'
      ? step.name
      : nextWork?.kind === 'work'
        ? `${nextWork.step.name}${nextWork.side && nextWork.step === phase.step ? ` · ${SIDE[nextWork.side].toLowerCase()}` : ''}`
        : 'fim da rotina';
  const now = () => Date.now();
  const clips = useClips(useMemo(() => routine.steps.flatMap((x) => (x.video ? [x.video] : [])), [routine]));
  const mirror = phase.kind === 'work' && phase.side === 'right';

  return (
    <div role="dialog" aria-modal="true" aria-label={routine.title} className="fixed inset-0 z-50 overflow-y-auto bg-bg text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-pri-tx">{routine.title}</p>
            <p className="text-sm text-ink3">Passo {stepNo} de {routine.steps.length}</p>
          </div>
          <Button variant="ghost" aria-pressed={sound} onClick={() => setSound((v) => !v)}>
            <span aria-hidden="true">{sound ? '🔊' : '🔇'}</span>Som
          </Button>
          <Button variant="ghost" onClick={onExit}>Sair</Button>
        </div>
        <ProgressBar value={progress} label="Progresso da rotina" />

        <div className="grid flex-1 content-center justify-items-center gap-3 text-center">
          {step.video && <MoveVideo key={step.name} id={step.video} name={step.name} url={clips[step.video]} rate={step.rate} mirror={mirror} playing={running} />}
          {phase.kind === 'work' && phase.side ? (
            <span className="rounded-full bg-pri-bg px-4 py-1 text-base font-bold text-pri-tx">{SIDE[phase.side]}</span>
          ) : phase.kind === 'rest' ? (
            <span className="rounded-full bg-nu-bg px-4 py-1 text-base font-bold text-nu-tx">Transição</span>
          ) : null}
          <h2 className="text-2xl leading-tight font-bold sm:text-3xl">{phase.kind === 'work' ? step.name : 'Prepare-se'}</h2>
          <div role="timer" aria-label="Tempo restante" className={`text-[64px] leading-none font-bold tabular-nums sm:text-[88px] ${left <= 3 && running ? 'text-pri' : ''}`}>
            {fmt(left)}
          </div>
          <p className="text-lg font-semibold text-ink2">Próximo: {nextLabel}</p>
          {s.paused !== null && <p className="font-semibold text-wn-tx">Pausado</p>}
          <div className="w-full rounded-xl border border-ln bg-sf p-4 text-left">
            <p>{step.cues[0]}</p>
            <details className="mt-1">
              <summary className="min-h-11 cursor-pointer content-center font-semibold text-pri">Mais dicas</summary>
              <ul className="grid gap-2">
                {step.cues.slice(1).map((c) => <li key={c}>{c}</li>)}
                {step.easier && <li className="border-t border-ln pt-2 text-ink2"><b>Mais fácil:</b> {step.easier}</li>}
              </ul>
            </details>
          </div>
        </div>
        <p aria-live="polite" className="sr-only">
          {phase.kind === 'work' ? `${step.name}${phase.side ? `, ${SIDE[phase.side].toLowerCase()}` : ''}` : `Prepare-se: ${step.name}`}
        </p>

        <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-2">
          <Button className="min-h-14" disabled={s.idx === 0} onClick={() => dispatch({ type: 'back', now: now() })}>Voltar</Button>
          <Button autoFocus variant="primary" className="min-h-14 text-lg" onClick={() => dispatch({ type: running ? 'pause' : 'resume', now: now() })}>
            {running ? 'Pausar' : 'Continuar'}
          </Button>
          <Button className="min-h-14" onClick={() => dispatch({ type: 'skip', now: now() })}>Pular</Button>
        </div>
      </div>
    </div>
  );
}
