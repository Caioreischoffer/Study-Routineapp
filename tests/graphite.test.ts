import { readFileSync, existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { geometry } from '@/components/inicio/graphite';

const file = readFileSync('public/3d/graphite.bin');
const data = new Uint8Array(file).buffer;

it('keeps the complete mesh and lights only chest, shoulders and triceps for Push', () => {
  const mesh = geometry(data, 'push');
  expect(mesh.indices.length).toBe(66781 * 3);
  expect(mesh.positions.length).toBe(41207 * 3);
  const active = new Set<number>();
  for (let i = 0; i < 41207; i++) {
    if (mesh.material[i * 3]) active.add(file[6 * 41207 + i]);
  }
  expect(active).toEqual(new Set([1, 3, 5]));
  expect(() => geometry(data.slice(0, 99), 'pull')).toThrow();
});

it('has a fallback for each workout and for rest', () => {
  for (const id of ['push', 'pull', 'pernas', 'inferior', 'superior', 'descanso']) {
    expect(existsSync('public/3d/graphite-' + id + '.webp')).toBe(true);
  }
});
