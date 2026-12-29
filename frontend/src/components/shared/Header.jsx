import { useDispatch } from 'react-redux';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import useUser from '../../hooks/useUser.js';
import { signedOut } from '../../redux/actions.js';
import { useGetMyApplicationsQuery } from '../../redux/applicationApi.js';
import { useLogoutMutation } from '../../redux/userApi.js';
import { watchForLeaving } from '../../utils/navigation.js';
import toast from '../../utils/toast.js';
import Avatar from '../ui/Avatar.jsx';
import Button from '../ui/Button.jsx';
import Link from '../ui/Link.jsx';
import Logo from '../ui/Logo.jsx';
import Popover from '../ui/Popover.jsx';
import Slider from '../ui/Slider.jsx';
import PalettePicker, { PaletteList } from './Palettes.jsx';

const PUBLIC = [
  { to: '/jobs', label: 'Jobs', className: 'public' },
  { to: '/browse', label: 'Companies', className: 'public' },
];
const LINKS = {
  guest: PUBLIC,
  student: [...PUBLIC, { to: '/applications', label: 'Applications' }],
  recruiter: [...PUBLIC, { to: '/admin/jobs', label: 'Your jobs' }, { to: '/admin/company', label: 'Your companies' }],
};
const MENU = {
  student: [{ to: '/profile', label: 'Profile' }, { to: '/saved', label: 'Saved jobs' }],
  recruiter: [{ to: '/profile', label: 'Profile' }, { to: '/admin/job/create', label: 'Post a job' }],
};

const useSignOut = () => {
  const [logout, { isLoading }] = useLogoutMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const signOut = async () => {
    const hasLeft = watchForLeaving();
    try {
      await logout().unwrap();
      // Leave the private page first, or its guard would send them to the sign-in page.
      if (!hasLeft()) await navigate('/', { flushSync: true });
      dispatch(signedOut());
      toast.success('You’re signed out');
    } catch (error) {
      toast.error(error.message);
    }
  };
  return { signOut, isLoading };
};

const ApplicationCount = () => {
  const { data } = useGetMyApplicationsQuery();
  return data?.length > 0 && <span className="tabular-nums">{data.length}</span>;
};

const AccountMenu = ({ user }) => {
  const { signOut, isLoading } = useSignOut();
  return (
    <Popover
      id="account-menu"
      label={`Account: ${user.fullname}`}
      buttonClass="avatar-button grid h-11 min-w-12 place-items-center rounded-full"
      button={<Avatar name={user.fullname} sizes={user.profile.photo} size="sm" />}
    >
      {(close) => (
        <>
          <div className="mb-1 px-3 pt-1.5 pb-2.5">
            <p className="truncate font-semibold">{user.fullname}</p>
            <p className="truncate text-small text-muted">{user.email}</p>
          </div>
          {MENU[user.role].map(({ to, label }) => <Link key={to} to={to} onClick={close} className="menu-item">{label}</Link>)}
          {/* On a phone the header has no room for the colours. */}
          <div className="my-1.5 border-y border-line py-1.5 sm:hidden"><PaletteList /></div>
          <button type="button" disabled={isLoading} onClick={signOut} className="menu-item">Sign out</button>
        </>
      )}
    </Popover>
  );
};

const Header = () => {
  const { user, ready, error } = useUser();
  const { pathname } = useLocation();
  const role = user?.role ?? 'guest';

  return (
    <header className="site-header">
      <div className="site-bar glass" data-role={role}>
        <Link to="/" aria-label="NextStop home" className="logo"><Logo /></Link>
        <nav aria-label="Main" className="site-nav">
          <Slider on={role + pathname} />
          {LINKS[role].map(({ to, label, className }) => (
            <NavLink key={to} to={to} viewTransition className={className}>
              {label}{to === '/applications' && <ApplicationCount />}
            </NavLink>
          ))}
        </nav>
        <PalettePicker />
        {user && <AccountMenu user={user} />}
        {/* Signing in is still possible when the first check failed. */}
        {!user && (ready || error) && <Button size="sm" to="/login">Sign in</Button>}
      </div>
    </header>
  );
};

export default Header;
