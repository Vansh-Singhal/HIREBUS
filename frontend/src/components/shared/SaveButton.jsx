import { useRef } from 'react';
import { LuBookmark } from 'react-icons/lu';
import { useLocation, useNavigate } from 'react-router-dom';
import useUser from '../../hooks/useUser.js';
import { useSetSavedMutation } from '../../redux/userApi.js';
import { animate } from '../../utils/motion.js';
import toast from '../../utils/toast.js';

const HOP = [{ transform: 'none' }, { transform: 'scale(0.7) translateY(2px)' }, { transform: 'scale(1.25) translateY(-3px)' }, { transform: 'none' }];

// Saves a job for a student. Anyone signed out goes to the sign-in page and back.
const SaveButton = ({ job, className = '' }) => {
  const { user, isRecruiter } = useUser();
  const [setSaved, { isLoading }] = useSetSavedMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const icon = useRef(null);
  if (isRecruiter) return null;

  const toggle = async () => {
    // A double click saves once, and doesn't undo itself.
    if (isLoading) return;
    if (!user) {
      navigate('/login', { viewTransition: true, state: { from: location.pathname + location.search } });
      return;
    }
    animate(icon.current, HOP, { duration: 480 });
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
      aria-label={`Save ${job.title}`}
      title={job.saved ? 'Saved' : 'Save'}
      onClick={toggle}
      className={`save ${className}`}
    >
      <span ref={icon}><LuBookmark aria-hidden="true" strokeWidth={1.75} /></span>
    </button>
  );
};

export default SaveButton;
