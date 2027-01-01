import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));

it('uses Ace07x for both installed app labels', () => {
  expect(manifest).toMatchObject({ name: 'Ace07x', short_name: 'Ace07x' });
});

it.each([192, 512])('ships the declared %i px launcher icon', (size) => {
  const icon = manifest.icons.find((i: { sizes: string }) => i.sizes === size + 'x' + size);
  const png = readFileSync('public' + icon.src);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
});

it('keeps the portrait in WebP under 150 kB', () => {
  const portrait = readFileSync('public/inicio/ace-portrait.webp');
  expect(portrait.toString('ascii', 8, 12)).toBe('WEBP');
  expect(portrait.length).toBeLessThan(150000);
});
