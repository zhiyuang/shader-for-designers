(() => {
  if (window.self !== window.top || location.protocol === 'file:') return;

  const key = 'course.language';
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a.language[hreflang]');
    if (!link || event.defaultPrevented) return;
    try {
      localStorage.setItem(key, link.hreflang);
    } catch {
      // The language link still works when storage is disabled.
    }
  });

  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  // Returning from a Chinese lesson or switching back from English is explicit.
  if (document.referrer && new URL(document.referrer).origin === location.origin) return;

  let preferred = navigator.languages?.[0] || navigator.language;
  try {
    preferred = localStorage.getItem(key) || preferred;
  } catch {
    // Use the browser preference for direct visits.
  }
  if (/^en(?:-|$)/i.test(preferred)) {
    document.documentElement.dataset.redirecting = 'true';
    location.replace('/en/' + location.search + location.hash);
  }
})();
