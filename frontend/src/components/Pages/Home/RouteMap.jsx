import { lineFor } from '../../../utils/constants.js';

// One line for each job type. Every line runs to the same last stop.
const LINES = [
  { type: 'Full-time', path: 'M20 90H150L290 230H1400' },
  { type: 'Part-time', path: 'M60 -400V120L206 266H1400' },
  { type: 'Contract', path: 'M20 420H200L354 266' },
  { type: 'Internship', path: 'M330 900V420L520 230V-400' },
  { type: 'Remote', path: 'M20 250H90L200 360H420L550 230' },
];

const SMALL_STOPS = [
  { type: 'Full-time', at: [[20, 90], [220, 160], [430, 230]] },
  { type: 'Part-time', at: [[60, 50], [133, 193]] },
  { type: 'Contract', at: [[20, 420], [120, 420]] },
  { type: 'Internship', at: [[330, 480], [520, 60], [520, 140]] },
  { type: 'Remote', at: [[20, 250], [145, 305], [455, 325]] },
];

const INTERCHANGES = [[260, 360], [390, 360]];

// Decorative. The links under the search box do the same job for the keyboard.
const RouteMap = ({ active, onActive, onOpen }) => {
  const dim = (type) => (active && active !== type ? 'opacity-20' : 'opacity-100');
  return (
    <svg viewBox="0 0 600 520" aria-hidden="true" fill="none" className="h-auto w-full overflow-visible">
      {LINES.map(({ type, path }) => (
        <g
          key={type}
          onPointerEnter={() => onActive(type)}
          onPointerLeave={() => onActive(null)}
          onClick={() => onOpen(type)}
          className={`cursor-pointer transition-opacity duration-200 ${dim(type)}`}
        >
          <path d={path} stroke="transparent" strokeWidth="36" />
          <path d={path} stroke={lineFor(type).color} strokeWidth="13" strokeLinejoin="round" />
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
