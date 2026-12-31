'use client';
import { useEffect, useRef, useState } from 'react';
import { useBeeper, useWakeLock } from '@/components/treino/MobilityPlayer';
import { Button } from '@/components/ui/Button';

const pad = (n: number) => String(n).padStart(2, '0');
const TIPS = ['Solte os ombros e o rosto.', 'Sinta o ar entrando e saindo.', 'A mente fugiu? Tudo bem, volte para a respiração.', 'Perceba o corpo apoiado.'];

/** Breathing timer: 4 s in, 6 s out, a tone at the start and at the end. */
export function Meditation({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [min, setMin] = useState(10);
  const [left, setLeft] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const end = useRef(0);
  const beep = useBeeper(true);
  const cb = useRef(onDone);
  cb.current = onDone;
  const running = left !== null && !paused;
  useWakeLock(running);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { setLeft(null); beep.stop(); cb.current(); }
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const start = () => { end.current = Date.now() + min * 60_000; setPaused(false); setLeft(min * 60); beep.start(); };
  const toggle = () => { if (paused) end.current = Date.now() + (left ?? 0) * 1000; setPaused(!paused); };
  const spent = left === null ? 0 : min * 60 - left;

  return (
    <div className="grid justify-items-center gap-5 px-3 py-6 text-center">
      <div className="grid size-60 place-items-center rounded-full" style={{ background: 'color-mix(in srgb, var(--c-mente) 10%, transparent)' }}>
        <div className={`grid size-52 place-items-center rounded-full ${running ? 'breathe' : ''}`} style={{ background: 'color-mix(in srgb, var(--c-mente) 28%, transparent)' }}>
          <span aria-hidden className="text-5xl">🧘</span>
        </div>
      </div>
      {left === null ? (
        <>
          {done && <p className="font-semibold text-ok-tx">✓ Meditação de hoje feita</p>}
          <div role="group" aria-label="Duração" className="flex flex-wrap justify-center gap-2">{[2, 5, 10, 15].map((m) => <Button key={m} aria-pressed={m === min} onClick={() => setMin(m)} className={`px-3 whitespace-nowrap ${m === min ? 'border-pri text-pri' : ''}`}>{m} min</Button>)}</div>
          <Button variant="primary" className="min-h-14 w-full max-w-xs text-lg" onClick={start}>Começar</Button>
          <p className="text-ink2">Dia corrido? Dois minutos já contam.</p>
        </>
      ) : (
        <>
          <div role="timer" aria-label="Tempo restante" className="text-5xl font-bold tabular-nums">{pad(Math.floor(left / 60))}:{pad(left % 60)}</div>
          <p className="text-xl font-semibold">{paused ? 'Pausado' : spent % 10 < 4 ? 'Inspire' : 'Solte o ar'}</p>
          <p className="text-ink2">{TIPS[Math.floor(spent / 40) % TIPS.length]}</p>
          <div className="flex gap-2"><Button onClick={toggle}>{paused ? 'Continuar' : 'Pausar'}</Button><Button variant="ghost" onClick={() => setLeft(null)}>Parar</Button></div>
        </>
      )}
    </div>
  );
}
