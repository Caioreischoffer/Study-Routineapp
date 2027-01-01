import { sceneOf } from './inicio';

const KEY = 'caiox:fundo';

/** Puts the chosen painting's accent on the page and remembers it for the next first paint. */
export function applyScene(x?: string) {
  const { id } = sceneOf(x);
  document.documentElement.dataset.fundo = id;
  try { localStorage.setItem(KEY, id); } catch { /* only avoids a flash on the next open */ }
}

export const THEME_SCRIPT = `try{document.documentElement.dataset.fundo=localStorage.getItem('${KEY}')||'crepusculo'}catch(e){}if(/^\\/(rotina)?$/.test(location.pathname))document.documentElement.dataset.cena='inicio'`;
