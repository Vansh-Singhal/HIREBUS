import { LuBookmark } from 'react-icons/lu';
import { useLocation, useNavigate } from 'react-router-dom';
import useUser from '../../hooks/useUser.js';
import { useSetSavedMutation } from '../../redux/userApi.js';
import toast from '../../utils/toast.js';

// Saves a job for a student. Anyone signed out goes to the sign-in page and back.
const SaveButton = ({ job, withLabel = false, className = '' }) => {
  const { user, isRecruiter } = useUser();
  const [setSaved, { isLoading }] = useSetSavedMutation();
  const navigate = useNavigate();
  const location = useLocation();
  if (isRecruiter) return null;

  const toggle = async () => {
    // A double click saves once, and doesn't undo itself.
    if (isLoading) return;
    if (!user) {
      navigate('/login', { viewTransition: true, state: { from: location.pathname + location.search } });
      return;
    }
    try {
      await setSaved({ jobId: job._id, saved: !job.saved }).unwrap();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <button
      type="button"
      aria-pressed={Boolean(job.saved)}
      aria-label={withLabel ? undefined : `Save ${job.title}`}
      title={withLabel ? undefined : job.saved ? 'Saved' : 'Save'}
      onClick={toggle}
      className={`save-button inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control font-bold transition-colors ${
        withLabel ? 'border-2 border-edge bg-surface px-4 hover:border-ink' : 'text-muted hover:bg-sunken hover:text-ink'
      } ${className}`}
    >
      <LuBookmark aria-hidden="true" className={`size-5 ${job.saved ? 'fill-signal text-ink' : ''}`} />
      {withLabel && (job.saved ? 'Saved' : 'Save')}
    </button>
  );
};

export default SaveButton;
