import { useLayoutEffect, useRef } from 'react';
import { animate } from '../../utils/motion.js';

const CHOSEN = ':scope > :is([aria-current="page"], [aria-current="true"], [aria-pressed="true"], :has(> :checked))';

// The pill behind the chosen one of a few things. Put it first inside their parent, and
// give it `on`: anything that changes when the choice does.
const Slider = ({ on }) => {
  const ref = useRef(null);
  const last = useRef(null);

  const place = (isMoving) => {
    const pill = ref.current;
    const chosen = pill.parentElement.querySelector(CHOSEN);
    pill.style.opacity = chosen ? 1 : 0;
    if (!chosen) {
      last.current = null;
      return;
    }
    const next = { transform: `translateX(${chosen.offsetLeft}px)`, width: `${chosen.offsetWidth}px` };
    if (isMoving && last.current && last.current.transform !== next.transform) animate(pill, [last.current, next], { duration: 480 });
    Object.assign(pill.style, next);
    last.current = next;
  };

  useLayoutEffect(() => place(true), [on]);
  // Not useEffect, which would stop watching only after the pill is gone.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => place(false));
    observer.observe(ref.current.parentElement);
    return () => observer.disconnect();
  }, []);

  return <span ref={ref} aria-hidden="true" className="slider" />;
};

export default Slider;
