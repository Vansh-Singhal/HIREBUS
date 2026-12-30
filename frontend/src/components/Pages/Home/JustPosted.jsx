import { useState } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { useViewTransitionState } from 'react-router-dom';
import useDelay from '../../../hooks/useDelay.js';
import { jobPreview, plural } from '../../../utils/format.js';
import JobPicture from '../../media/JobPicture.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';
import { ErrorState, LoadingRows } from '../../ui/States.jsx';

const ROWS = 6;
// Passing over a row on the way to another shouldn't open it.
const PAUSE = 160;
const firstParagraph = (text = '') => text.split('\n')[0];

const Row = ({ job, isOpen, onOpen }) => {
  const to = `/job/${job._id}`;
  const isLeaving = useViewTransitionState(to);
  return (
    <li
      className={isOpen ? 'is-open' : ''}
      onPointerEnter={({ pointerType }) => pointerType !== 'touch' && onOpen(PAUSE)}
      onPointerLeave={() => onOpen(null)}
      onFocus={({ target }) => target.matches(':focus-visible') && onOpen(0)}
    >
      <div className="summary">
        <h3 style={{ viewTransitionName: isLeaving ? 'title' : undefined }}>
          <Link to={to} state={{ preview: jobPreview(job) }}>{job.title}</Link>
        </h3>
        <p className="text-muted">
          {job.company?.logo && <Avatar name={job.company.name} sizes={job.company.logo} size="mini" shape="company" />}
          {job.company?.name}, {job.location}{job.company?.isDemo && ' (demo)'}
        </p>
        <p className="font-medium">{job.salary}</p>
      </div>
      <div className="more" aria-hidden="true">
        <div>
          <div className="inner">
            <div className="picture" style={{ viewTransitionName: isLeaving && isOpen ? 'picture' : undefined }}>
              <JobPicture job={job} sizes="(min-width: 900px) 640px, 100vw" />
            </div>
            <div>
              <p className="line-clamp-4 text-muted">{firstParagraph(job.description)}</p>
              <ul className="needs mt-3">
                {job.requirements?.slice(0, 3).map((need, index) => <li key={index}>{need}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
};

// The newest jobs. The one you point at opens.
const JustPosted = ({ jobs, total, error, onRetry }) => {
  const [open, setOpen] = useState(0);
  const after = useDelay();

  return (
    <section className="band wrap" aria-labelledby="just-posted">
      <div className="band-head arrives">
        <h2 id="just-posted" className="text-section">Just posted</h2>
        <Button variant="soft" to="/jobs">
          {total > ROWS ? `All ${plural(total, 'job')}` : 'All jobs'} <LuArrowRight aria-hidden="true" className="go" />
        </Button>
      </div>
      {error && !jobs && <ErrorState error={error} onRetry={onRetry} headingLevel="h3" />}
      {!jobs && !error && <LoadingRows count={ROWS} label="Loading jobs" className="h-20" />}
      {jobs?.length === 0 && <p className="text-lead text-muted">No jobs yet. New ones appear here.</p>}
      <ul className="folds">
        {jobs?.slice(0, ROWS).map((job, index) => (
          <Row key={job._id} job={job} isOpen={index === open} onOpen={(wait) => after(wait, () => setOpen(index))} />
        ))}
      </ul>
    </section>
  );
};

export default JustPosted;
