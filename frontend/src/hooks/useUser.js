import { useSelector } from 'react-redux';

// The signed-in person. `ready` is false until the API has said who that is, and `error`
// is set if it couldn't.
const useUser = () => {
  const { user, ready, error } = useSelector((state) => state.auth);
  return { user, ready, error, isStudent: user?.role === 'student', isRecruiter: user?.role === 'recruiter' };
};

export default useUser;
