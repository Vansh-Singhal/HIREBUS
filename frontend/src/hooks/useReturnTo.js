import { useLocation } from 'react-router-dom';

const HOME = { student: '/jobs', recruiter: '/admin/jobs' };

// Where to go after signing in: back to the page that asked for it, or the usual start.
// Only a path on this site is accepted.
const useReturnTo = () => {
  const { state } = useLocation();
  const from = typeof state?.from === 'string' && /^\/(?!\/)/.test(state.from) ? state.from : null;
  return { from, pathFor: (user) => from ?? HOME[user.role] ?? '/' };
};

export default useReturnTo;
