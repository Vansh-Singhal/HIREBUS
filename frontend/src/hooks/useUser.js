import { useSelector } from 'react-redux';

// The signed-in person. `ready` is false until the API has said who that is.
const useUser = () => {
  const { user, ready } = useSelector((state) => state.auth);
  return { user, ready, isStudent: user?.role === 'student', isRecruiter: user?.role === 'recruiter' };
};

export default useUser;
