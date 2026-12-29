import { useEffect, useRef } from 'react';
import { LuCheck, LuX } from 'react-icons/lu';
import { formatDate } from '../../utils/format.js';
import { animate } from '../../utils/motion.js';

const DECISIONS = { accepted: 'Accepted', rejected: 'Not selected' };
const CAR = '2.125rem';

// The stops an application has really made. Applications from before viewing was
// recorded may have a decision and no viewed date.
const stopsFor = ({ status, createdAt, viewedAt, decidedAt }) => {
  const decision = DECISIONS[status];
  return [
    { label: 'Applied', detail: formatDate(createdAt), reached: true },
    {
      label: 'Viewed',
      detail: viewedAt ? formatDate(viewedAt) : decision ? 'No date' : 'Not opened yet',
      reached: Boolean(viewedAt || decision),
    },
    {
      label: decision ?? 'Decision',
      detail: decision ? (decidedAt ? formatDate(decidedAt) : 'No date') : 'Waiting',
      reached: Boolean(decision),
    },
  ];
};

// An application drawn as a line with a bus on it: Applied, Viewed, Decision.
const RouteProgress = ({ application, order = 0, className = '' }) => {
  const stops = stopsFor(application);
  const last = stops.findLastIndex((stop) => stop.reached);
  const part = last / 2;
  const ref = useRef(null);
  const at = useRef(0);
  const Icon = { accepted: LuCheck, rejected: LuX }[application.status];

  // The bus drives from where it was to where it is now.
  useEffect(() => {
    const [run, car] = [ref.current.querySelector('.run'), ref.current.querySelector('.car')];
    const back = (at.current - part) * (ref.current.offsetWidth - car.offsetWidth);
    const options = { duration: 900 + Math.abs(part - at.current) * 500, delay: 150 + order * 110, fill: 'backwards' };
    animate(run, [{ transform: `scaleX(${at.current})` }, { transform: `scaleX(${part})` }], options);
    animate(car, [{ transform: `translateX(${back}px)` }, { transform: 'none' }], options);
    at.current = part;
  }, [part, order]);

  return (
    <div ref={ref} className={`track ${className}`}>
      <span aria-hidden="true" className="rail" />
      <span aria-hidden="true" className="run" style={{ transform: `scaleX(${part})` }} />
      <span aria-hidden="true" className="car" style={{ left: `calc((100% - ${CAR}) * ${part})` }}>{Icon && <Icon />}</span>
      <ol aria-label="Application progress">
        {stops.map(({ label, detail, reached }, index) => (
          <li key={index} aria-current={index === last ? 'step' : undefined} className={reached ? 'reached' : ''}>
            <b>{label}</b>{detail}
          </li>
        ))}
      </ol>
    </div>
  );
};

export default RouteProgress;
