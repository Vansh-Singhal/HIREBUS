import { useState } from 'react';
import { LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useViewTransitionState } from 'react-router-dom';
import { useDeleteJobMutation, useGetMyJobsQuery } from '../../../redux/jobApi.js';
import { plural, timeAgo } from '../../../utils/format.js';
import toast from '../../../utils/toast.js';
import Avatar from '../../ui/Avatar.jsx';
import Button, { IconButton } from '../../ui/Button.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

const STAGES = [
  { status: 'pending', label: 'to decide' },
  { status: 'accepted', label: 'accepted' },
  { status: 'rejected', label: 'not selected' },
];

// Everyone who applied, on a line from "to decide" to a decision.
const WhereTheyAre = ({ job, to }) => {
  const { applications, faces } = job;
  if (!applications.total) return <p className="where-nobody text-muted">Nobody has applied yet</p>;
  return (
    <Link to={to} className="where">
      <span className="sr-only">Review {plural(applications.total, 'applicant')} for {job.title}: </span>
      {STAGES.map(({ status, label }) => (
        <span key={status} className={applications[status] ? 'has-some' : ''}>
          <span className="faces" aria-hidden="true">
            {(faces[status] ?? []).map(({ name, photo, isNew }, index) => (
              <Avatar key={index} name={name} sizes={photo} size="sm" tinted={isNew} />
            ))}
          </span>
          <span className="words">{applications[status] || <span className="sr-only">0</span>} {label}<span className="sr-only">. </span></span>
        </span>
      ))}
    </Link>
  );
};

const MyJobRow = ({ job, order, onDelete }) => {
  const to = `/admin/job/applications/${job._id}`;
  const isLeaving = useViewTransitionState(to);
  return (
    <li className="rise" style={{ '--i': order }}>
      <div className="min-w-0">
        <h2 className="w-fit" style={{ viewTransitionName: isLeaving ? 'title' : undefined }}><Link to={to}>{job.title}</Link></h2>
        <p className="mt-1 text-small text-muted">
          {[job.company?.name, job.location, plural(job.position, 'opening')].filter(Boolean).join(', ')}. Posted {timeAgo(job.createdAt).toLowerCase()}.
        </p>
      </div>
      <WhereTheyAre job={job} to={to} />
      <div className="flex">
        <Link to={`/admin/job/${job._id}/edit`} aria-label={`Edit ${job.title}`} title="Edit" className="icon-btn"><LuPencil aria-hidden="true" /></Link>
        <IconButton label={`Delete ${job.title}`} icon={LuTrash2} onClick={() => onDelete(job)} />
      </div>
    </li>
  );
};

const waitingText = (jobs) => {
  const waiting = jobs.reduce((sum, { applications }) => sum + applications.pending, 0);
  if (waiting) return waiting === 1 ? 'One application is waiting for your decision.' : `${waiting} applications are waiting for your decision.`;
  return jobs.some(({ applications }) => applications.total) ? 'Everyone has an answer.' : null;
};

const MyJobs = () => {
  const { data, error, refetch } = useGetMyJobsQuery();
  const [deleteJob] = useDeleteJobMutation();
  const [removing, setRemoving] = useState(null);

  return (
    <div className="wrap page">
      <PageHead title="Your jobs" action={data?.length > 0 && <Button icon={LuPlus} to="/admin/job/create">Post a job</Button>}>
        {data && waitingText(data)}
      </PageHead>
      <LoadError data={data} error={error} onRetry={refetch} />
      {!data && !error && <LoadingRows count={4} className="h-28" label="Loading your jobs" />}
      {data?.length === 0 && (
        <EmptyState title="You haven’t posted a job yet" action={<Button to="/admin/job/create">Post a job</Button>}>
          Your jobs show up here with everyone who applies.
        </EmptyState>
      )}
      {data?.length > 0 && (
        <ul className="job-lines">
          {data.map((job, index) => <MyJobRow key={job._id} job={job} order={Math.min(index, 8)} onDelete={setRemoving} />)}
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
