const KEY = 'nextstop-theme';
export const THEMES = ['light', 'dark', 'system'];

// Private windows can refuse storage. The theme then lasts until the page closes.
export const savedTheme = () => {
  try {
    const theme = localStorage.getItem(KEY);
    return THEMES.includes(theme) ? theme : 'system';
  } catch {
    return 'system';
  }
};

export const applyTheme = (theme) => {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
};

export const saveTheme = (theme) => {
  applyTheme(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Nothing to do: the choice still applies to this page.
  }
};
