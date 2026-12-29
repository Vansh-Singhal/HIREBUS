import { useSyncExternalStore } from 'react';

// Loads the 3D bus stop once, the first time a page needs it, and then shares it.
// It is undefined while loading, and null where it can't run well.
let scene;
let loading = null;
const listeners = new Set();

const use = (created) => {
  scene = created;
  scene?.setPalette(document.documentElement.dataset.palette);
  listeners.forEach((listener) => listener());
};

const load = () => {
  loading ??= import('../scene/busStop.js')
    .then(({ default: createBusStop }) => createBusStop(() => use(null)))
    .catch(() => null)
    .then(use);
};

const subscribe = (listener) => {
  listeners.add(listener);
  load();
  return () => listeners.delete(listener);
};
const current = () => scene;

const useStop = () => useSyncExternalStore(subscribe, current);

// For the palette, which must not load the scene by itself.
export const paintStop = (palette) => scene?.setPalette(palette);

export default useStop;
