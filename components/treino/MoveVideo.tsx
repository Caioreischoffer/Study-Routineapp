'use client';
import { useEffect, useRef, useState } from 'react';

const src = (id: string) => `/movimentos/${id}.mp4`;

/** Loads every clip of the routine up front (about 150 KB each), so changing step never waits for the network. */
export function useClips(ids: string[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = [...new Set(ids)].join(',');
  useEffect(() => {
    let live = true;
    const made: string[] = [];
    void (async () => {
      for (const id of key.split(',').filter(Boolean)) {
        try {
          const res = await fetch(src(id));
          if (!res.ok) continue;
          const url = URL.createObjectURL(await res.blob());
          if (!live) return URL.revokeObjectURL(url);
          made.push(url);
          setUrls((u) => ({ ...u, [id]: url }));
        } catch {
          /* the video tag tries by itself */
        }
      }
    })();
    return () => {
      live = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [key]);
  return urls;
}

/** A person doing the movement, slowly and in a loop. */
export function MoveVideo({ id, name, url, rate = 1, mirror, playing }: { id: string; name: string; url?: string; rate?: number; mirror?: boolean; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  // Keep the address the clip started with: swapping it mid-play would restart the movement.
  const [first] = useState(url);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.defaultPlaybackRate = v.playbackRate = rate;
    if (playing) void v.play()?.catch(() => {});
    else v.pause();
  }, [playing, rate]);
  return (
    <video
      ref={ref} src={first ?? src(id)} poster={`/movimentos/${id}.webp`} muted loop playsInline autoPlay={playing} preload="auto" disablePictureInPicture
      aria-label={`Vídeo: ${name}`} className="aspect-[4/3] max-h-[40dvh] w-auto max-w-full rounded-2xl border border-white/15 bg-[#2a1e20] object-cover" style={mirror ? { transform: 'scaleX(-1)' } : undefined}
    />
  );
}
