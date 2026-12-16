'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';

const pad = (n: number) => String(n).padStart(2, '0');

function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 660;
    g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.5);
    navigator.vibrate?.(300);
  } catch {
    /* sound is a bonus */
  }
}

/** Focus timer that survives background throttling (counts to an end time). */
export function FocusTimer({ onComplete }: { onComplete: (minutes: number) => void }) {
  const [len, setLen] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const end = useRef(0);
  const done = useRef(onComplete);
  done.current = onComplete;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        setRunning(false);
        beep();
        done.current(len);
      }
    }, 500);
    return () => clearInterval(id);
  }, [running, len]);

  const pick = (m: number) => {
    setRunning(false);
    setLen(m);
    setLeft(m * 60);
  };
  const toggle = () => {
    if (running) return setRunning(false);
    const s = left > 0 ? left : len * 60;
    end.current = Date.now() + s * 1000;
    setLeft(s);
    setRunning(true);
  };

  return (
    <div className="grid gap-3 rounded-lg border border-ln p-3">
      <div role="timer" aria-label="Tempo de foco" className="text-4xl font-bold tabular-nums">{pad(Math.floor(left / 60))}:{pad(left % 60)}</div>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={toggle}>{running ? 'Pausar' : left < len * 60 && left > 0 ? 'Continuar' : 'Iniciar'}</Button>
        {[25, 50].map((m) => (
          <Button key={m} aria-pressed={len === m} onClick={() => pick(m)} className={len === m ? 'border-pri text-pri' : ''}>{m} min</Button>
        ))}
      </div>
    </div>
  );
}
