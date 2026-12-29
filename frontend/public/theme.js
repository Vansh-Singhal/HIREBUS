// Runs before the first paint, so the chosen colours never flash. A separate file,
// because the security policy blocks scripts inside the page.
document.documentElement.dataset.palette = (() => {
  try {
    const saved = localStorage.getItem('nextstop-palette');
    if (['midnight', 'harbour', 'pulse'].includes(saved)) return saved;
    // Before there were palettes, people could choose a light theme.
    if (localStorage.getItem('nextstop-theme') === 'light') return 'harbour';
  } catch {
    // Storage is blocked, so the usual colours are used.
  }
  return 'midnight';
})();
