'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { sceneOf } from '@/lib/inicio';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The painting behind the page. While it is mounted, the whole app wears the dark glass colours. */
export function Scene({ id }: { id?: string }) {
  const s = sceneOf(id);
  useIso(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name=theme-color]');
    const was = meta?.getAttribute('content');
    root.dataset.cena = '1';
    meta?.setAttribute('content', '#0d0a0c');
    return () => {
      delete root.dataset.cena;
      if (was) meta?.setAttribute('content', was === '#0d0a0c' ? getComputedStyle(root).getPropertyValue('--bg').trim() : was);
    };
  }, []);
  return (
    <div aria-hidden className="fixed inset-0 -z-10 bg-[#0d0a0c]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/cenas/${s.id}.webp`} alt="" className="size-full object-cover" style={{ objectPosition: s.at }} />
      <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_24%_14%,rgba(12,6,20,.7),transparent),linear-gradient(rgba(13,10,12,.38),rgba(13,10,12,.26)_40%,rgba(13,10,12,.86)_96%)]" />
    </div>
  );
}

const COLORS = ['#ff2d46', '#ff5a1f', '#ff9f0a', '#ffd60a', '#24c95a', '#00c2a8', '#12c4ff', '#3b46ff', '#7a3cff', '#ff2fb3'];
const MS = 1350;

/** Streaks of light when the app opens, once per visit. Any touch or key skips it. */
export function Opening() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const off = () => { c.style.display = 'none'; };
    try {
      if (sessionStorage.getItem('caiox:abertura') || matchMedia('(prefers-reduced-motion: reduce)').matches) return off();
      sessionStorage.setItem('caiox:abertura', '1');
    } catch { return off(); }
    const g = c.getContext('2d');
    if (!g) return off();
    const w = (c.width = innerWidth), h = (c.height = innerHeight), far = Math.hypot(w, h) / 2;
    const rays = Array.from({ length: 170 }, () => ({ a: Math.random() * 6.2832, z: Math.random(), v: 0.5 + Math.random(), w: 1 + Math.random() * 5, c: COLORS[(Math.random() * COLORS.length) | 0] }));
    let raf = 0, t0 = 0, skip = 0;
    const stop = () => { skip ||= performance.now(); };
    const end = () => { cancelAnimationFrame(raf); removeEventListener('pointerdown', stop); removeEventListener('keydown', stop); off(); };
    const draw = (now: number) => {
      t0 ||= now;
      const t = (now - t0) / MS, out = skip ? (now - skip) / 180 : Math.max(0, (t - 0.6) / 0.4);
      if (out >= 1) return end();
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, w, h);
      g.globalAlpha = 1 - out;
      g.fillStyle = '#0d0a0c';
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter';
      for (const r of rays) {
        const p = (r.z + t * t * 2.6 * r.v) % 1, a = p * p * far * 1.1, b = Math.min(far * 1.3, a + (0.06 + p * 0.5) * far * (0.3 + t));
        const [x, y] = [Math.cos(r.a), Math.sin(r.a)];
        g.globalAlpha = Math.min(1, t * 6) * (1 - out) * Math.min(1, p * 3);
        g.strokeStyle = r.c;
        g.lineWidth = r.w * (0.3 + p * 1.6);
        g.beginPath();
        g.moveTo(w / 2 + x * a, h / 2 + y * a);
        g.lineTo(w / 2 + x * b, h / 2 + y * b);
        g.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    addEventListener('pointerdown', stop);
    addEventListener('keydown', stop);
    raf = requestAnimationFrame(draw);
    return end;
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-50 size-full" />;
}
