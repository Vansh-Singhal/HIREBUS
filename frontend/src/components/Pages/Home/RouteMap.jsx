import { useEffect, useRef } from 'react';
import { lineFor } from '../../../utils/constants.js';

// One line for each job type. Every line runs to the same last stop.
const LINES = [
  { type: 'Full-time', points: [[20, 90], [150, 90], [290, 230], [1400, 230]] },
  { type: 'Part-time', points: [[60, -400], [60, 120], [206, 266], [1400, 266]] },
  { type: 'Contract', points: [[20, 420], [200, 420], [354, 266]] },
  { type: 'Internship', points: [[330, 900], [330, 420], [520, 230], [520, -400]] },
  { type: 'Remote', points: [[20, 250], [90, 250], [200, 360], [420, 360], [550, 230]] },
];

const SMALL_STOPS = [
  { type: 'Full-time', at: [[20, 90], [220, 160], [430, 230]] },
  { type: 'Part-time', at: [[60, 50], [133, 193]] },
  { type: 'Contract', at: [[20, 420], [120, 420]] },
  { type: 'Internship', at: [[330, 480], [520, 60], [520, 140]] },
  { type: 'Remote', at: [[20, 250], [145, 305], [455, 325]] },
];

const INTERCHANGES = [[260, 360], [390, 360]];

const pathOf = (points) => `M${points.map((point) => point.join(' ')).join('L')}`;

const SPEED = 0.42;

// A small train that runs along a line while it is chosen.
const Train = ({ points }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lengths = points.map(([x, y], index) => (index ? Math.hypot(x - points[index - 1][0], y - points[index - 1][1]) : 0));
    const total = lengths.reduce((sum, length) => sum + length);
    let travelled = 0;
    const frames = points.map(([x, y], index) => {
      travelled += lengths[index];
      return { transform: `translate(${x}px, ${y}px)`, offset: Math.min(1, travelled / total), opacity: 1 };
    });
    const run = ref.current.animate(frames, { duration: total / SPEED, iterations: Infinity });
    return () => run.cancel();
  }, [points]);

  return <circle ref={ref} r="4" fill="var(--sign)" className="pointer-events-none opacity-0" />;
};

// Decorative. The links under the search box do the same job for the keyboard.
const RouteMap = ({ active, onActive, onOpen }) => {
  const dim = (type) => (active && active !== type ? 'opacity-20' : 'opacity-100');
  return (
    <svg viewBox="0 0 600 520" aria-hidden="true" fill="none" className="h-auto w-full overflow-visible">
      {LINES.map(({ type, points }) => (
        <g
          key={type}
          onPointerEnter={() => onActive(type)}
          onPointerLeave={() => onActive(null)}
          onClick={() => onOpen(type)}
          className={`cursor-pointer transition-opacity duration-200 ${dim(type)}`}
        >
          <path d={pathOf(points)} stroke="transparent" strokeWidth="36" />
          <path d={pathOf(points)} stroke={lineFor(type).color} strokeWidth="13" strokeLinejoin="round" />
          {active === type && <Train points={points} />}
        </g>
      ))}
      {SMALL_STOPS.map(({ type, at }) => at.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r="8" fill="var(--sign)" stroke={lineFor(type).color} strokeWidth="5" className={`pointer-events-none transition-opacity duration-200 ${dim(type)}`} />
      )))}
      <g className="pointer-events-none" stroke="var(--ink)" fill="var(--surface)">
        {INTERCHANGES.map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" strokeWidth="6" />)}
        <rect x="341" y="217" width="26" height="62" rx="13" strokeWidth="6" />
        <circle cx="535" cy="247" r="42" strokeWidth="15" className="map-target" />
      </g>
    </svg>
  );
};

export default RouteMap;
