import type { ReactNode } from 'react';
import { Object3D } from './Object3D';

/** Top of every screen: big light title over the painting, with the screen's own object moving beside it. */
export function Hero({ art, title, eyebrow, sub, children }: { art: string; title: ReactNode; eyebrow?: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <header className="sombra relative flex min-h-36 items-center gap-2 md:min-h-44">
      <div className="grid min-w-0 flex-1 gap-1.5">
        {eyebrow && <p className="text-ink2">{eyebrow}</p>}
        <h1 className="text-[34px] leading-[1.08] font-light tracking-tight text-balance md:text-[46px]">{title}</h1>
        {sub && <p className="text-ink2">{sub}</p>}
        {children && <div className="mt-1.5 flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      <Object3D name={art} className="flutua -mr-2 size-36 flex-none drop-shadow-[0_14px_18px_rgba(0,0,0,.55)] md:size-52" />
    </header>
  );
}
