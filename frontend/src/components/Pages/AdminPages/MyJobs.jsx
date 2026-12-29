import { useState } from 'react';
import { LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useDeleteJobMutation, useGetMyJobsQuery } from '../../../redux/jobApi.js';
import { lineFor } from '../../../utils/constants.js';
import { plural, timeAgo } from '../../../utils/format.js';
import toast from '../../../utils/toast.js';
import Button, { IconButton } from '../../ui/Button.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import LineBadge from '../../ui/LineBadge.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, ErrorState, LoadingRows } from '../../ui/States.jsx';

const Count = ({ value, label, strong }) => (
  <div className="flex-1 sm:w-24 sm:flex-none">
    <dd className={`text-heading leading-none font-extrabold tabular-nums ${value ? '' : 'text-muted'}`}>
      {value}
      {strong && value > 0 && <span aria-hidden="true" className="ml-1.5 inline-block size-2.5 -translate-y-0.5 rounded-full bg-signal ring-2 ring-ink" />}
    </dd>
    <dt className="mt-1 text-tiny text-muted">{label}</dt>
  </div>
);

const MyJobRow = ({ job, onDelete }) => {
  const { applications } = job;
  return (
    <li className="group relative grid gap-x-8 gap-y-4 bg-surface py-5 pr-3 pl-12 sm:pl-16 lg:grid-cols-[1fr_auto_auto] lg:items-center">
      <span aria-hidden="true" className={`${lineFor(job.jobType).bg} absolute -top-0.5 bottom-0 left-4 w-2 sm:left-6`} />
      <span aria-hidden="true" style={{ '--stop': lineFor(job.jobType).color }} className="job-stop stop absolute top-7 left-2.5 size-5 border-4 sm:left-[1.125rem]" />
      <div className="min-w-0">
        <h2 className="text-lead leading-snug font-extrabold break-words">
          <Link to={`/admin/job/applications/${job._id}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">{job.title}</Link>
        </h2>
        <p className="mt-0.5 text-small text-muted">
          {[job.company?.name, job.location, plural(job.position, 'opening')].filter(Boolean).join(', ')}
        </p>
        <p className="mt-2 flex items-center gap-3 text-small text-muted"><LineBadge type={job.jobType} /> Posted {timeAgo(job.createdAt).toLowerCase()}</p>
      </div>
      <dl className="flex gap-4">
        <Count value={applications.pending} label="To decide" strong />
        <Count value={applications.accepted} label="Accepted" />
        <Count value={applications.rejected} label="Not selected" />
      </dl>
      <div className="flex items-center gap-1">
        <Button size="sm" to={`/admin/job/applications/${job._id}`} className="mr-auto lg:w-44">
          {applications.total ? `Review ${plural(applications.total, 'applicant')}` : 'No applicants yet'}
        </Button>
        <Link to={`/admin/job/${job._id}/edit`} aria-label={`Edit ${job.title}`} title="Edit" className="grid size-11 place-items-center rounded-control hover:bg-sunken">
          <LuPencil aria-hidden="true" className="size-5" />
        </Link>
        <IconButton label={`Delete ${job.title}`} icon={LuTrash2} onClick={() => onDelete(job)} />
      </div>
    </li>
  );
};

const MyJobs = () => {
  const { data, error, refetch } = useGetMyJobsQuery();
  const [deleteJob] = useDeleteJobMutation();
  const [removing, setRemoving] = useState(null);

  return (
    <div className="wrap">
      <PageHead title="Your jobs" action={<Button variant="primary" icon={LuPlus} to="/admin/job/create">Post a job</Button>} />
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {!data && !error && <LoadingRows count={4} className="h-28" label="Loading your jobs" />}
      {data?.length === 0 && (
        <EmptyState title="You haven’t posted a job yet" action={<Button variant="primary" to="/admin/job/create">Post a job</Button>}>
          Your jobs show up here with everyone who applies.
        </EmptyState>
      )}
      {data?.length > 0 && (
        <ul className="divide-y-2 divide-ground overflow-hidden rounded-panel border-2 border-hairline">
          {data.map((job) => <MyJobRow key={job._id} job={job} onDelete={setRemoving} />)}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={`Delete ${removing?.title}?`}
        confirmLabel="Delete job"
        onConfirm={async () => {
          await deleteJob(removing._id).unwrap();
          toast.success('Job deleted');
        }}
      >
        <p>
          The job page goes away for everyone
          {removing?.applications.total > 0 && <>, and so {removing.applications.total === 1 ? 'does' : 'do'} its {plural(removing.applications.total, 'application')}</>}.
          This can’t be undone.
        </p>
      </ConfirmDialog>
    </div>
  );
};

export default MyJobs;
