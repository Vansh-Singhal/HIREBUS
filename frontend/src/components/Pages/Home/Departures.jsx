import { useState } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { useViewTransitionState } from 'react-router-dom';
import { jobPreview, timeAgo } from '../../../utils/format.js';
import Button from '../../ui/Button.jsx';
import LineBadge from '../../ui/LineBadge.jsx';
import Link from '../../ui/Link.jsx';

const ROWS = 6;
const COLUMNS = 'sm:grid-cols-[7rem_1fr_8.5rem] lg:grid-cols-[7rem_1.5fr_1fr_1fr_7.5rem]';

const Row = ({ job, index, arriving }) => {
  const to = `/job/${job._id}`;
  const isOpening = useViewTransitionState(to);
  return (
    <li style={{ '--row': index }} className={`${arriving ? 'board-row' : ''} group relative grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1 py-4 ${COLUMNS}`}>
      <span className="text-small font-bold text-signal tabular-nums max-sm:order-3">{timeAgo(job.createdAt)}</span>
      <h3 className="min-w-0 text-lead leading-tight font-bold tracking-normal max-sm:col-span-2">
        <Link
          to={to}
          state={{ preview: jobPreview(job) }}
          style={{ viewTransitionName: isOpening ? 'job-title' : undefined }}
          className="inline-block after:absolute after:inset-0 group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4"
        >
          {job.title}
        </Link>
        <span className="mt-0.5 block text-small font-normal text-panel-muted lg:hidden">{job.company?.name}, {job.location}</span>
      </h3>
      <span className="truncate max-lg:hidden">{job.company?.name}</span>
      <span className="truncate text-panel-muted max-lg:hidden">{job.location}</span>
      <LineBadge type={job.jobType} className="justify-self-end max-sm:order-4" />
    </li>
  );
};

// The newest jobs, laid out like the board at a station.
const Departures = ({ jobs, total, error, onRetry }) => {
  // Jobs arrive once. Coming back to the page shows them at rest.
  const [arriving] = useState(!jobs);

  return (
    <section className="on-panel bg-panel text-panel-ink" aria-labelledby="latest">
      <div className="wrap py-12 sm:py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 id="latest" className="text-title">Just posted</h2>
          <Button variant="panel" to="/jobs">
            {total > ROWS ? `All ${total} jobs` : 'All jobs'} <LuArrowRight aria-hidden="true" />
          </Button>
        </div>
        <div aria-hidden="true" className={`hidden gap-x-5 border-b-2 border-panel-line pb-2 text-small text-panel-muted sm:grid ${COLUMNS}`}>
          <span>Posted</span><span>Job</span><span className="max-lg:hidden">Company</span><span className="max-lg:hidden">Location</span><span className="justify-self-end">Type</span>
        </div>
        {error && !jobs && (
          <div role="alert" className="py-12 text-center">
            <p className="mb-4 text-lead">{error.message}</p>
            <Button variant="panel" onClick={onRetry}>Try again</Button>
          </div>
        )}
        {!jobs && !error && (
          <div role="status">
            <span className="sr-only">Loading jobs</span>
            {Array.from({ length: ROWS }, (_, index) => (
              <div key={index} className="flex h-[5.375rem] items-center border-b-2 border-panel-raised sm:h-[3.75rem]">
                <span className="skeleton h-4 w-full rounded-full bg-panel-raised! sm:w-3/4" />
              </div>
            ))}
          </div>
        )}
        {jobs?.length === 0 && <p className="py-12 text-center text-lead">No jobs yet. New ones appear here.</p>}
        {jobs && <ul className="divide-y-2 divide-panel-raised">{jobs.map((job, index) => <Row key={job._id} job={job} index={index} arriving={arriving} />)}</ul>}
      </div>
    </section>
  );
};

export default Departures;
