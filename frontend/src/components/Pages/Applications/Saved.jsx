import useChosenJob from '../../../hooks/useChosenJob.js';
import { useGetSavedJobsQuery } from '../../../redux/userApi.js';
import { JobRows, JobWindow } from '../../shared/JobRows.jsx';
import Button from '../../ui/Button.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

// A job that is unsaved here stays until the page is left, so a slip is easy to undo.
const Saved = () => {
  const { data, error, refetch } = useGetSavedJobsQuery();
  const [chosen, choose] = useChosenJob(data);
  return (
    <div className="wrap page with-window">
      <div className="min-w-0">
        <PageHead title="Saved jobs" back={{ to: '/jobs', label: 'All jobs' }} />
        <LoadError data={data} error={error} onRetry={refetch} />
        {!data && !error && <LoadingRows count={3} className="h-24" label="Loading saved jobs" />}
        {data?.length === 0 && (
          <EmptyState title="No saved jobs" action={<Button to="/jobs">Find a job</Button>}>
            Use the bookmark on any job to keep it here.
          </EmptyState>
        )}
        {data?.length > 0 && <JobRows jobs={data} chosen={chosen} onChoose={choose} />}
      </div>
      {chosen && <JobWindow job={chosen} />}
    </div>
  );
};

export default Saved;
