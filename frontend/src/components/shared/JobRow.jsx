import { LuMapPin } from 'react-icons/lu';
import { useViewTransitionState } from 'react-router-dom';
import { lineFor } from '../../utils/constants.js';
import { formatDate, isNew, jobPreview, timeAgo } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import LineBadge from '../ui/LineBadge.jsx';
import Link from '../ui/Link.jsx';
import SaveButton from './SaveButton.jsx';

const STATUS = { pending: 'Applied', accepted: 'Accepted', rejected: 'Not selected' };

// A job in a list. The rows sit on one line, coloured by job type, with a stop for each job.
export const JobRow = ({ job, showCompany = true, headingLevel: Heading = 'h2' }) => {
  const to = `/job/${job._id}`;
  const isOpening = useViewTransitionState(to);

  return (
    <li className="job-row group relative flex gap-4 bg-surface py-5 pr-2 pl-12 transition-colors sm:gap-5 sm:py-6 sm:pr-4 sm:pl-16" style={{ '--stop': lineFor(job.jobType).color }}>
      <span aria-hidden="true" className={`${lineFor(job.jobType).bg} absolute -top-0.5 bottom-0 left-4 w-2 sm:left-6`} style={{ viewTransitionName: isOpening ? 'job-line' : undefined }} />
      <span aria-hidden="true" className="job-stop stop absolute top-7 left-2.5 size-5 border-4 sm:top-8 sm:left-[1.125rem]" />
      {showCompany && <Avatar name={job.company?.name} sizes={job.company?.logo} shape="company" className="max-sm:hidden" />}
      <div className="min-w-0 grow">
        <Heading className="text-lead leading-snug font-extrabold sm:text-heading">
          <Link
            to={to}
            state={{ preview: jobPreview(job) }}
            className="inline-block after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
            style={{ viewTransitionName: isOpening ? 'job-title' : undefined }}
          >
            {job.title}
          </Link>
        </Heading>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-small text-muted sm:text-body">
          {showCompany && <span className="font-semibold text-ink">{job.company?.name ?? 'Company removed'}</span>}
          <span className="inline-flex items-center gap-1"><LuMapPin aria-hidden="true" className="size-4" />{job.location}</span>
          <span>{job.salary}</span>
        </p>
        <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-small text-muted">
          <LineBadge type={job.jobType} />
          <span title={formatDate(job.createdAt)} className={isNew(job.createdAt) ? 'font-bold text-ink' : ''}>
            {isNew(job.createdAt) && 'New, '}{timeAgo(job.createdAt).toLowerCase()}
          </span>
          {job.myApplication && <span className="font-bold text-ink">{STATUS[job.myApplication.status]}</span>}
        </p>
      </div>
      <SaveButton job={job} className="relative self-start" />
    </li>
  );
};

export const JobRows = ({ jobs, ...props }) => (
  <ul className="divide-y-2 divide-ground overflow-hidden rounded-panel border-2 border-hairline">
    {jobs.map((job) => <JobRow key={job._id} job={job} {...props} />)}
  </ul>
);

export default JobRows;
