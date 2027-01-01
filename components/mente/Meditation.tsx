'use client';
import { useEffect, useRef, useState } from 'react';
import { useBeeper, useWakeLock } from '@/components/treino/MobilityPlayer';
import { Icon3D, Object3D } from '@/components/ui/Object3D';
import { Button } from '@/components/ui/Button';
import { lineAt, SESSIONS, type Session } from '@/content/meditation';

const pad = (n: number) => String(n).padStart(2, '0');

/** Reads a line in Portuguese with the phone's own voice, slowly. */
function speak(text: string) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR';
    u.rate = 0.82;
    u.pitch = 0.95;
    const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-') === 'pt-BR');
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch { /* the text on screen still guides */ }
}
const hush = () => { try { speechSynthesis.cancel(); } catch { /* no voice here */ } };

/** Pick a session, press play, follow the voice. */
export function Meditation({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [s, setS] = useState<Session | null>(null);
  const [sec, setSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [voice, setVoice] = useState(true);
  const from = useRef(0);
  const beep = useBeeper(true);
  const cb = useRef(onDone);
  cb.current = onDone;
  const running = !!s && !paused;
  useWakeLock(running);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSec(Math.floor((Date.now() - from.current) / 1000)), 250);
    return () => clearInterval(id);
  }, [running]);
  const line = s ? lineAt(s, sec) : null;
  useEffect(() => { if (line && running && voice) speak(line.text); }, [line?.text, running]);
  useEffect(() => {
    if (!s || sec < s.minutes * 60) return;
    setS(null);
    beep.stop();
    cb.current();
  }, [s, sec]);
  useEffect(() => hush, []);

  const start = (x: Session) => { from.current = Date.now(); setSec(0); setPaused(false); setS(x); beep.start(); };
  const toggle = () => { if (paused) from.current = Date.now() - sec * 1000; else hush(); setPaused(!paused); };

  if (s && line) {
    const left = Math.max(0, s.minutes * 60 - sec);
    return (
      <div role="dialog" aria-modal="true" aria-label={s.title} className="fixed inset-0 z-50 grid content-center justify-items-center gap-6 overflow-y-auto bg-[rgba(13,10,12,.72)] px-4 py-8 text-center backdrop-blur-lg">
        <div className="relative grid size-64 place-items-center">
          <div aria-hidden className={`absolute size-64 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/.75),rgb(var(--glow)/.22)_60%,transparent)] ${running ? 'breathe' : ''}`} />
          <Object3D name="vela" className="relative size-52" />
        </div>
        <p aria-live="polite" className="min-h-24 max-w-md text-2xl leading-snug font-semibold">{line.text}</p>
        <div role="timer" aria-label="Tempo restante" className="text-ink3 tabular-nums">{pad(Math.floor(left / 60))}:{pad(left % 60)}</div>
        <div className="flex gap-2">
          <Button variant="ghost" aria-pressed={voice} aria-label="Voz" onClick={() => { if (voice) hush(); setVoice(!voice); }}>{voice ? '🔊' : '🔇'}</Button>
          <Button variant="primary" className="px-8" onClick={toggle}>{paused ? 'Continuar' : 'Pausar'}</Button>
          <Button variant="ghost" onClick={() => { hush(); setS(null); }}>Sair</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      {done && <p className="font-semibold text-ok-tx">✓ Feita hoje</p>}
      {SESSIONS.map((x, i) => (
        <button key={x.id} type="button" onClick={() => start(x)} className={`flex min-h-24 items-center gap-4 vidro border-2 px-5 text-left ${i === 0 ? 'border-pri' : 'border-ln'}`}>
          <Icon3D name={x.icon} className="size-14" />
          <span className="flex-1"><b className="block text-xl">{x.title}</b><span className="text-ink3">{x.minutes} min, com voz</span></span>
          <span aria-hidden className="grid size-12 place-content-center rounded-full bg-pri-btn text-xl text-pri-on">▶</span>
        </button>
      ))}
      <a href="https://open.spotify.com/search/medita%C3%A7%C3%A3o%20guiada%20iniciantes" target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-center vidro font-semibold"><Icon3D name="fone" className="mr-2 size-7" />Ouvir uma no Spotify ↗</a>
    </div>
  );
}
