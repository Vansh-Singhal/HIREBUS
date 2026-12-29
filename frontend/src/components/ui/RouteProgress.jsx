import { LuCheck, LuX } from 'react-icons/lu';
import { formatDate } from '../../utils/format.js';

const DECISIONS = {
  accepted: { label: 'Accepted', tone: 'good' },
  rejected: { label: 'Not selected', tone: 'bad' },
};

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
      label: decision?.label ?? 'Decision',
      detail: decision ? (decidedAt ? formatDate(decidedAt) : 'No date') : 'Waiting',
      reached: Boolean(decision),
      tone: decision?.tone,
    },
  ];
};

const RING = { good: 'border-good bg-good text-ground', bad: 'border-bad bg-bad text-ground' };

// An application drawn as a route: Applied, Viewed, Decision.
const RouteProgress = ({ application, className = '' }) => {
  const stops = stopsFor(application);
  const last = stops.findLastIndex((stop) => stop.reached);

  return (
    <ol className={`flex ${className}`} aria-label="Application progress">
      {stops.map(({ label, detail, reached, tone }, index) => (
        <li key={label} aria-current={index === last ? 'step' : undefined} className="relative min-w-0 flex-1 pr-2">
          {index < stops.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute top-2.5 right-0 left-0 h-1 bg-hairline"
            >
              <span className={`block h-full origin-left bg-ink transition-transform duration-500 ${index < last ? '' : 'scale-x-0'}`} />
            </span>
          )}
          <span
            aria-hidden="true"
            className={`relative grid size-6 place-items-center rounded-full border-4 ${
              RING[tone] ?? (index === last ? 'border-ink bg-signal' : reached ? 'border-ink bg-surface' : 'border-edge bg-surface')
            }`}
          >
            {tone === 'good' && <LuCheck strokeWidth={4} className="size-3.5" />}
            {tone === 'bad' && <LuX strokeWidth={4} className="size-3.5" />}
          </span>
          <span className={`mt-1.5 block text-small leading-tight font-bold ${reached ? '' : 'text-muted'}`}>{label}</span>
          <span className="block text-tiny text-muted">{detail}</span>
        </li>
      ))}
    </ol>
  );
};

export default RouteProgress;
