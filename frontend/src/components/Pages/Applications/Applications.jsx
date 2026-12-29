import { useGetMyApplicationsQuery } from '../../../redux/applicationApi.js';
import Button from '../../ui/Button.jsx';
import LineBadge from '../../ui/LineBadge.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import RouteProgress from '../../ui/RouteProgress.jsx';
import { EmptyState, ErrorState, LoadingRows } from '../../ui/States.jsx';
import Avatar from '../../ui/Avatar.jsx';

const ApplicationRow = ({ application }) => {
  const { job } = application;
  return (
    <li className="grid gap-x-10 gap-y-6 rounded-panel border-2 border-hairline bg-surface p-5 sm:p-6 md:grid-cols-2 md:items-center">
      <div className="flex min-w-0 gap-4">
        <Avatar name={job?.company?.name} sizes={job?.company?.logo} shape="company" className="max-sm:hidden" />
        <div className="min-w-0">
          <h2 className="text-lead leading-snug font-extrabold break-words">
            {job ? <Link to={`/job/${job._id}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">{job.title}</Link> : 'Job removed'}
          </h2>
          <p className="mt-0.5 text-small text-muted">
            {job ? [job.company?.name, job.location].filter(Boolean).join(', ') : 'The recruiter deleted this job.'}
          </p>
          {job && <LineBadge type={job.jobType} className="mt-2" />}
        </div>
      </div>
      <RouteProgress application={application} />
    </li>
  );
};

const Applications = () => {
  const { data, error, refetch } = useGetMyApplicationsQuery(undefined, { refetchOnFocus: true });
  return (
    <div className="wrap">
      <PageHead title="Applications" />
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {!data && !error && <LoadingRows count={3} className="h-36" label="Loading applications" />}
      {data?.length === 0 && (
        <EmptyState title="You haven’t applied yet" action={<Button variant="primary" to="/jobs">Find a job</Button>}>
          Each application shows up here with the date it was sent, opened and decided.
        </EmptyState>
      )}
      {data?.length > 0 && (
        <ul className="grid gap-4">
          {data.map((application) => <ApplicationRow key={application._id} application={application} />)}
        </ul>
      )}
    </div>
  );
};

export default Applications;
