(() => {
  try {
    const saved = window.localStorage.getItem('l0-polarity');
    if (saved === 'chalk') {
      document.documentElement.setAttribute('data-polarity', 'chalk');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#EFECE4');
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  try {
    const navEntries = window.performance?.getEntriesByType?.('navigation');
    const nav = navEntries?.[0];
    const isReload = Boolean(nav && 'type' in nav && nav.type === 'reload');
    if (!window.location.hash || isReload) {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      if (isReload && window.location.hash && window.location.pathname === '/') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
  } catch {
    // Ignore history/navigation errors in restricted contexts
  }
})();
