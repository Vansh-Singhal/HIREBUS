import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useUser from '../../hooks/useUser.js';
import { EmptyState, LoadingRows } from '../ui/States.jsx';
import Button from '../ui/Button.jsx';

// Wraps private pages. Leave `role` out for pages open to anyone who is signed in.
const RequireRole = ({ role }) => {
  const { user, ready } = useUser();
  const location = useLocation();

  if (!ready) return <div className="wrap pt-12"><LoadingRows /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (role && user.role !== role) {
    return (
      <div className="wrap pt-12">
        <EmptyState title={`This page is for ${role}s`} action={<Button variant="primary" to="/">Go to the home page</Button>}>
          You’re signed in as a {user.role}.
        </EmptyState>
      </div>
    );
  }
  return <Outlet />;
};

export default RequireRole;
