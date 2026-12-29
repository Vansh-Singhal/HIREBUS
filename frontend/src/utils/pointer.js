// Two small effects for a mouse. Buttons with `data-magnetic` lean towards the pointer,
// and media with `data-cursor="View"` shows that word next to it. The normal cursor stays.
const PULL = 0.14;
const LABEL_OFFSET = 16;

const listen = (signal) => {
  const label = document.createElement('div');
  label.className = 'cursor-label';
  label.setAttribute('aria-hidden', 'true');
  document.body.append(label);

  let magnet = null;
  let frame = 0;
  const release = () => {
    if (magnet) magnet.style.translate = '';
    magnet = null;
  };

  const update = ({ target, clientX, clientY }) => {
    const element = target instanceof Element ? target : null;
    const nextMagnet = element?.closest('[data-magnetic]') ?? null;
    if (nextMagnet !== magnet) release();
    if (nextMagnet) {
      magnet = nextMagnet;
      // `translate` moves the box, so take it off again to find the resting place.
      const box = magnet.getBoundingClientRect();
      const [x = 0, y = 0] = magnet.style.translate.split(' ').map(parseFloat);
      const pull = (point, start, size, moved) => Math.max(-8, Math.min(8, (point - (start - (moved || 0) + size / 2)) * PULL));
      magnet.style.translate = `${pull(clientX, box.left, box.width, x)}px ${pull(clientY, box.top, box.height, y)}px`;
    }

    const media = element?.closest('[data-cursor]');
    label.classList.toggle('is-shown', Boolean(media));
    if (media) {
      label.textContent = media.dataset.cursor;
      label.style.transform = `translate(${clientX + LABEL_OFFSET}px, ${clientY + LABEL_OFFSET}px)`;
    }
  };

  const hide = () => {
    release();
    label.classList.remove('is-shown');
  };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => update(event));
  }, { signal, passive: true });
  document.addEventListener('pointerdown', () => label.classList.remove('is-shown'), { signal });
  document.documentElement.addEventListener('pointerleave', hide, { signal });
  // The page can change under a mouse that stays still.
  window.addEventListener('popstate', hide, { signal });
  document.addEventListener('keydown', hide, { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    release();
    label.remove();
  });
};

// Follows the setting if it changes while the page is open.
const startPointerEffects = () => {
  const wanted = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let controller = null;
  const sync = () => {
    controller?.abort();
    controller = wanted.matches ? new AbortController() : null;
    if (controller) listen(controller.signal);
  };
  sync();
  wanted.addEventListener('change', sync);
};

export default startPointerEffects;
