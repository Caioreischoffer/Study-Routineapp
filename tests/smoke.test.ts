import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('smoke', () => {
  it('runs tests', () => {
    expect(1 + 1).toBe(2);
  });
  it('defines the primary button colour token for the default theme', () => {
    const css = readFileSync('app/globals.css', 'utf8');
    expect(css).toMatch(/--pri-btn:\s*#1f6b4a/);
  });
});
