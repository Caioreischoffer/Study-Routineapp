'use client';
import { useEffect, useRef, useState } from 'react';
import { renderer } from './graphite';

const circle = Math.PI * 2;

export function Body({ workout }: { workout: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = ref.current!;
    setReady(false);
    if (!window.IntersectionObserver || !window.ResizeObserver) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const { signal } = controller;
    let scene: ReturnType<typeof renderer> | undefined;
    let visible = false, requested = false;
    let angle = 0, speed = 0, elapsed = 0, last = 0, frame = 0;
    let intro = !reduce.matches;
    let drag: { id:number; x:number; time:number } | null = null;

    function schedule() {
      if (!frame && scene && visible) frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      if (!scene || !visible) return;
      const dt = last ? Math.min(80, now-last) : 0;
      last = now;
      if (intro) {
        elapsed += dt;
        const t = Math.min(elapsed / 11000, 1);
        angle = circle * (t - Math.sin(t * circle) / (2 * circle));
        intro = t < 1;
      } else if (!drag && speed) {
        angle += speed * dt;
        speed *= Math.exp(-dt / 230);
        if (Math.abs(speed) < .00005) speed = 0;
      }
      scene.draw(angle);
      if (intro || (!drag && speed)) schedule();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = last = speed = 0;
      drag = null;
    }
    function fallback() {
      stop();
      scene?.dispose();
      scene = undefined;
      if (!signal.aborted) setReady(false);
    }
    async function load() {
      requested = true;
      try {
        const response = await fetch('/3d/graphite.bin', { signal });
        if (!response.ok) throw Error('Figure unavailable');
        const data = await response.arrayBuffer();
        if (signal.aborted) return;
        scene = renderer(canvas, data, workout);
        if (visible) scene.draw(angle);
        setReady(true);
        schedule();
      } catch { fallback(); }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      if (!visible) stop();
      else if (!requested) void load();
      else schedule();
    }, { threshold: [0, .01], rootMargin: '0px 0px -58px 0px' });
    observer.observe(canvas);
    const size = new ResizeObserver(() => schedule());
    size.observe(canvas);
    canvas.addEventListener('webglcontextlost', fallback, { signal });
    reduce.addEventListener('change', () => {
      if (reduce.matches) { intro = false; stop(); }
    }, { signal });
    canvas.addEventListener('pointerdown', e => {
      if (!scene || !e.isPrimary || e.button !== 0) return;
      stop();
      intro = false;
      canvas.setPointerCapture(e.pointerId);
      drag = { id:e.pointerId, x:e.clientX, time:e.timeStamp };
    }, { signal });
    canvas.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const delta = (e.clientX - drag.x) * circle / canvas.clientWidth;
      angle += delta;
      speed = Math.max(-.012, Math.min(.012, delta / Math.max(8, e.timeStamp - drag.time)));
      drag.x = e.clientX;
      drag.time = e.timeStamp;
      schedule();
    }, { signal });
    function release(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      if (reduce.matches || e.type !== 'pointerup' || e.timeStamp - drag.time > 90) speed = 0;
      drag = null;
      last = 0;
      schedule();
    }
    canvas.addEventListener('pointerup', release, { signal });
    canvas.addEventListener('pointercancel', release, { signal });
    canvas.addEventListener('lostpointercapture', release, { signal });
    canvas.addEventListener('keydown', e => {
      if (!scene || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      stop();
      intro = false;
      angle += (e.key === 'ArrowRight' ? 1 : -1) * circle / 24;
      schedule();
    }, { signal });
    return () => {
      controller.abort();
      observer.disconnect();
      size.disconnect();
      fallback();
    };
  }, [workout]);

  return (
    <div className="anatomy">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/3d/graphite-${workout}.webp`} alt="Músculos do treino" hidden={ready} />
      <canvas ref={ref} tabIndex={ready ? 0 : -1} aria-hidden={!ready} role="img"
        aria-label="Corpo 3D. Arraste ou use as setas esquerda e direita para girar."
        style={{ opacity: ready ? 1 : 0, pointerEvents: ready ? 'auto' : 'none' }} />
    </div>
  );
}
