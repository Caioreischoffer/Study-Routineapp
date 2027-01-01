// Run before hydration so the intro and the rest of the app load concurrently.
const start = `(() => {
  const root = document.currentScript.previousElementSibling;
  const today = new Date().toDateString();
  try {
    const key = 'ace07x:last-opening';
    if (localStorage.getItem(key) !== today) root.dataset.daily = 'true';
    localStorage.setItem(key, today);
  } catch { /* Use the short version when storage is unavailable. */ }
  const events = ['click', 'keydown', 'pagehide', 'visibilitychange'];
  function dismiss(event) {
    if (event.type === 'keydown') event.preventDefault();
    if (event.type === 'click' || event.type === 'keydown') event.stopPropagation();
    root.hidden = true;
    for (const type of events) window.removeEventListener(type, dismiss, true);
    root.removeEventListener('animationend', finish);
  }
  function finish(event) {
    if (event.target === root) dismiss(event);
  }
  for (const type of events) window.addEventListener(type, dismiss, true);
  root.addEventListener('animationend', finish);
  if (document.hidden) dismiss({type:'hidden'});
})();`;

export function Opening() {
  return (
    <>
      <div className="opening" aria-hidden="true" suppressHydrationWarning>
        <div className="wordmark"><b>Ace</b><span>0<i /></span><b>7x</b></div>
        <small>by ACEON</small>
        <div className="loading-day"><div />Carregando seu dia</div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: start }} />
    </>
  );
}
