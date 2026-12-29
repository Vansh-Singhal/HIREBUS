import { paintStop } from '../hooks/useStop.js';

const KEY = 'nextstop-palette';

// `dots` are only for the picker. The colours themselves are in styles/palettes.css.
export const PALETTES = [
  { name: 'midnight', label: 'Midnight', text: 'Deep and light blue', ground: '#082338', dots: ['#bbe1fa', '#3282b8', '#0f4c75'] },
  { name: 'harbour', label: 'Harbour', text: 'Bright, with navy', ground: '#f9f7f7', dots: ['#112d4e', '#3f72af', '#dbe2ef'] },
  { name: 'pulse', label: 'Pulse', text: 'Dark, with pink and aqua', ground: '#121a2e', dots: ['#ff2e63', '#08d9d6', '#eaeaea'] },
];

// public/theme.js puts the saved palette on the page before anything is drawn.
const listeners = new Set();
export const currentPalette = () => document.documentElement.dataset.palette ?? 'midnight';
export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const paintBrowser = () => {
  const { ground } = PALETTES.find(({ name }) => name === currentPalette());
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground);
};
paintBrowser();

export const choosePalette = (name) => {
  document.documentElement.dataset.palette = name;
  paintBrowser();
  paintStop(name);
  listeners.forEach((listener) => listener());
  try {
    localStorage.setItem(KEY, name);
  } catch {
    // Private windows can refuse storage. The choice then lasts until the page closes.
  }
};
