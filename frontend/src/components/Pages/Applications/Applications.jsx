import { useViewTransitionState } from 'react-router-dom';
import { useGetMyApplicationsQuery } from '../../../redux/applicationApi.js';
import { jobPreview } from '../../../utils/format.js';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import RouteProgress from '../../ui/RouteProgress.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

const ApplicationRow = ({ application, order }) => {
  const { job } = application;
  const isLeaving = useViewTransitionState(`/job/${job?._id}`);
  return (
    <li className="rise grid gap-x-14 gap-y-6 border-t border-line py-8 last:border-b md:grid-cols-2 md:items-center" style={{ '--i': order }}>
      <div className="min-w-0">
        <h2 className="w-fit text-heading" style={{ viewTransitionName: isLeaving ? 'title' : undefined }}>
          {job
            ? <Link to={`/job/${job._id}`} state={{ preview: jobPreview(job) }} className="inline-block py-1 transition-colors hover:text-accent">{job.title}</Link>
            : 'Job removed'}
        </h2>
        <p className="mt-1.5 text-muted">
          {job ? [job.company?.name, job.location].filter(Boolean).join(', ') : 'The recruiter deleted this job.'}
        </p>
      </div>
      <RouteProgress application={application} order={order} />
    </li>
  );
};

const Applications = () => {
  const { data, error, refetch } = useGetMyApplicationsQuery(undefined, { refetchOnFocus: true, refetchOnMountOrArgChange: true });
  return (
    <div className="wrap page">
      <PageHead title="Applications" />
      <LoadError data={data} error={error} onRetry={refetch} />
      {!data && !error && <LoadingRows count={3} className="h-36" label="Loading applications" />}
      {data?.length === 0 && (
        <EmptyState title="You haven’t applied yet" action={<Button to="/jobs">Find a job</Button>}>
          Each application shows up here with the date it was sent, opened and decided.
        </EmptyState>
      )}
      {data?.length > 0 && (
        <ul>
          {data.map((application, index) => <ApplicationRow key={application._id} application={application} order={Math.min(index, 6)} />)}
        </ul>
      )}
    </div>
  );
};

export default Applications;
