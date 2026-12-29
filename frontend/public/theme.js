// Runs before the first paint, so a chosen theme never flashes. A separate file,
// because the security policy blocks scripts inside the page.
try {
  const theme = localStorage.getItem('nextstop-theme');
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {
  // Storage is blocked, so the device's theme is used.
}
