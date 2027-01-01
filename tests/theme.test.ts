import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCENES } from '@/lib/inicio';

const css = readFileSync('app/globals.css', 'utf8');
const vars = (sel: string) => Object.fromEntries([...css.slice(css.indexOf(sel)).split('}')[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('themes', () => {
  it.each(SCENES.map((t) => t.id))('%s is readable (WCAG AA)', (id) => {
    const v = { ...vars(':root {'), ...(id === 'crepusculo' ? {} : vars(`:root[data-fundo='${id}']`)) };
    for (const bg of ['bg', 'sf', 'sf2']) for (const ink of ['ink', 'ink2', 'ink3', 'pri']) expect(ratio(v[ink], v[bg]), `${ink} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    expect(ratio(v['pri-on'], v['pri-btn'])).toBeGreaterThanOrEqual(4.5);
    expect(ratio(v['pri-tx'], v['pri-bg'])).toBeGreaterThanOrEqual(4.5);
    for (const c of ['estudo', 'corpo', 'comida', 'mente', 'lazer']) expect(ratio(v[`c-${c}`], v.sf), c).toBeGreaterThanOrEqual(3);
  });
});
