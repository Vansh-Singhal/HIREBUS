import { useGetSavedJobsQuery } from '../../../redux/userApi.js';
import JobRows from '../../shared/JobRow.jsx';
import Button from '../../ui/Button.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, ErrorState, LoadingRows } from '../../ui/States.jsx';

// A job that is unsaved here stays until the page is left, so a slip is easy to undo.
const Saved = () => {
  const { data, error, refetch } = useGetSavedJobsQuery();
  return (
    <div className="wrap">
      <PageHead title="Saved jobs" />
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {!data && !error && <LoadingRows count={3} className="h-32" label="Loading saved jobs" />}
      {data?.length === 0 && (
        <EmptyState title="No saved jobs" action={<Button variant="primary" to="/jobs">Find a job</Button>}>
          Use the bookmark on any job to keep it here.
        </EmptyState>
      )}
      {data?.length > 0 && <JobRows jobs={data} />}
    </div>
  );
};

export default Saved;
