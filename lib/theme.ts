export const THEMES = [
  { id: 'areia', name: 'Areia', colors: ['#f6f1e7', '#fffdf8', '#1f6b4a'] },
  { id: 'verde', name: 'Noite verde', colors: ['#0b0f0d', '#1c2420', '#4ade80'] },
  { id: 'brasa', name: 'Brasa', colors: ['#100d0c', '#251e1b', '#ff8f55'] },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
const KEY = 'caiox:tema';

export const themeOf = (x?: string): ThemeId => THEMES.find((t) => t.id === x)?.id ?? 'areia';

export function applyTheme(x?: string) {
  const id = themeOf(x);
  document.documentElement.dataset.tema = id;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEMES.find((t) => t.id === id)!.colors[0]);
  try { localStorage.setItem(KEY, id); } catch { /* only avoids a flash on the next open */ }
}

export const THEME_SCRIPT = `try{document.documentElement.dataset.tema=localStorage.getItem('${KEY}')||'areia'}catch(e){}if(/^\\/(rotina)?$/.test(location.pathname))document.documentElement.dataset.cena='1'`;
