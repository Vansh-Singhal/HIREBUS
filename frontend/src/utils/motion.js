// Small helpers for motion that depends on where things are. The rest is in styles/motion.css.
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

export const isStill = () => reduced.matches;

// Runs `frames` on an element, or does nothing for people who ask for less motion.
export const animate = (element, frames, options) => (
  isStill() || !element ? null : element.animate(frames, { easing: EASE, ...options })
);

export const scrollBehavior = () => (isStill() ? 'auto' : 'smooth');
