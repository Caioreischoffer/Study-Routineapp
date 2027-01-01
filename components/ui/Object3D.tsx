'use client';
import { useEffect, useRef, useState } from 'react';

const cache = new Map<string, Promise<string>>();
/** Whole file as a blob: kept by the service worker, so it also plays offline. */
function clip(name: string) {
  let p = cache.get(name);
  if (!p) {
    p = fetch(`/3d/${name}.webm`).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); return URL.createObjectURL(await r.blob()); });
    p.catch(() => cache.delete(name));
    cache.set(name, p);
  }
  return p;
}
/** Safari plays WebM without its transparency, so it gets the still picture. */
const canPlay = () => !/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent) && !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A rendered object that moves in a loop (tools/arte). Decorative: the text beside it says everything. */
export function Object3D({ name, className = '' }: { name: string; className?: string }) {
  const [src, setSrc] = useState('');
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    let live = true;
    setOn(false);
    setSrc('');
    try { if (canPlay()) clip(name).then((u) => live && setSrc(u), () => {}); } catch { /* the still picture stays */ }
    return () => { live = false; };
  }, [name]);
  useEffect(() => { if (src) void ref.current?.play()?.catch(() => {}); }, [src]);
  return (
    <span aria-hidden className={`pointer-events-none block ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/3d/${name}.webp`} alt="" className={`size-full object-contain ${on ? 'hidden' : ''}`} />
      {src && <video ref={ref} src={src} muted loop playsInline autoPlay onPlaying={() => setOn(true)} className={`size-full object-contain ${on ? '' : 'hidden'}`} />}
    </span>
  );
}

/** Small 3D icon (Fluent Emoji, MIT). */
export function Icon3D({ name, className = 'size-8' }: { name: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/3d/e-${name}.webp`} alt="" aria-hidden className={`inline-block flex-none object-contain ${className}`} />;
}
