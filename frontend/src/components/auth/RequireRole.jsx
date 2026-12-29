import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import userApi from '../../redux/userApi.js';
import usePageTitle from '../../hooks/usePageTitle.js';
import useUser from '../../hooks/useUser.js';
import Redirect from '../shared/Redirect.jsx';
import { EmptyState, ErrorState, LoadingRows } from '../ui/States.jsx';
import Button from '../ui/Button.jsx';

const WrongRole = ({ role, own }) => {
  usePageTitle(`For ${role}s`);
  return (
    <div className="wrap pt-12">
      <EmptyState headingLevel="h1" title={`This page is for ${role}s`} action={<Button variant="primary" to="/">Go to the home page</Button>}>
        You’re signed in as a {own}.
      </EmptyState>
    </div>
  );
};

// Wraps private pages. Leave `role` out for pages open to anyone who is signed in.
const RequireRole = ({ role }) => {
  const { user, ready, error } = useUser();
  const dispatch = useDispatch();
  const location = useLocation();

  if (error && !ready) {
    const retry = () => dispatch(userApi.endpoints.me.initiate(undefined, { subscribe: false, forceRefetch: true }));
    return <div className="wrap pt-12"><ErrorState error={error} onRetry={retry} title="We couldn’t check your account" /></div>;
  }
  if (!ready) return <div className="wrap pt-12"><LoadingRows /></div>;
  if (!user) return <Redirect to="/login" from={location.pathname + location.search} />;
  if (role && user.role !== role) return <WrongRole role={role} own={user.role} />;
  return <Outlet />;
};

export default RequireRole;
