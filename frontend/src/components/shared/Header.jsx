import { useEffect, useRef, useState } from 'react';
import { LuLogOut, LuMenu, LuUser, LuX } from 'react-icons/lu';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import useUser from '../../hooks/useUser.js';
import { useLogoutMutation } from '../../redux/userApi.js';
import { signedOut } from '../../redux/actions.js';
import { useDispatch } from 'react-redux';
import { watchForLeaving } from '../../utils/navigation.js';
import toast from '../../utils/toast.js';
import Avatar from '../ui/Avatar.jsx';
import Button from '../ui/Button.jsx';
import Link from '../ui/Link.jsx';
import Logo from '../ui/Logo.jsx';
import ThemeSwitch from './ThemeSwitch.jsx';

const PUBLIC = [
  { to: '/jobs', label: 'Jobs' },
  { to: '/browse', label: 'Companies' },
];
const LINKS = {
  guest: [...PUBLIC, { to: '/about', label: 'About' }],
  student: [...PUBLIC, { to: '/saved', label: 'Saved' }, { to: '/applications', label: 'Applications' }],
  recruiter: [...PUBLIC, { to: '/admin/jobs', label: 'Your jobs' }, { to: '/admin/company', label: 'Your companies' }],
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

// The pages as stops on one line. The ring marks where you are.
const RouteNav = ({ links }) => (
  <nav aria-label="Main" className="hidden self-stretch lg:block">
    <ul className="route-nav relative flex h-full">
      {links.map(({ to, label }) => (
        <li key={to}>
          <NavLink to={to} viewTransition className="group relative flex h-full items-center px-5 pb-2 font-bold text-panel-muted transition-colors hover:text-panel-ink aria-[current=page]:text-panel-ink">
            {({ isActive }) => (
              <>
                {label}
                <span aria-hidden="true" className="absolute inset-x-0 bottom-2.5 h-0.5 bg-panel-line" />
                <span aria-hidden="true" className="absolute bottom-[0.4375rem] left-1/2 size-2 -translate-x-1/2 rounded-full bg-panel-muted transition-transform group-hover:scale-150" />
                {isActive && (
                  <span aria-hidden="true" className="nav-stop absolute bottom-[0.1875rem] left-[calc(50%-0.5rem)] size-4 rounded-full border-4 border-signal bg-panel" />
                )}
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);

const AccountMenu = ({ user }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { signOut, isLoading } = useSignOut();

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => !ref.current.contains(event.target) && setOpen(false);
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  const close = () => setOpen(false);
  return (
    <div
      ref={ref}
      className="relative hidden lg:block"
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget && close()}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        close();
        ref.current.querySelector('button').focus();
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={`Account: ${user.fullname}`}
        onClick={() => setOpen(!open)}
        className="rounded-full"
      >
        <Avatar name={user.fullname} sizes={user.profile.photo} size="sm" />
      </button>
      {open && (
        <div id="account-menu" className="menu absolute right-0 mt-3 w-64 rounded-panel border-2 border-panel-line bg-panel p-2 text-panel-ink shadow-overlay">
          <div className="border-b-2 border-panel-line px-3 pt-2 pb-3">
            <p className="truncate font-bold">{user.fullname}</p>
            <p className="truncate text-small text-panel-muted">{user.email}</p>
          </div>
          <Link to="/profile" onClick={close} className="mt-2 flex items-center gap-3 rounded-control px-3 py-2.5 font-semibold hover:bg-panel-raised">
            <LuUser aria-hidden="true" className="size-5" /> Profile
          </Link>
          <button type="button" disabled={isLoading} onClick={signOut} className="flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left font-semibold hover:bg-panel-raised">
            <LuLogOut aria-hidden="true" className="size-5" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

const MobileMenu = ({ links, user, ready }) => {
  const { signOut } = useSignOut();
  const stops = [{ to: '/', label: 'Home' }, ...links, ...(user ? [{ to: '/profile', label: 'Profile' }] : [])];
  return (
    <nav id="mobile-menu" aria-label="Main" className="menu border-t-2 border-panel-line bg-panel lg:hidden">
      <div className="wrap max-h-[calc(100dvh-4rem)] overflow-y-auto py-5">
        <ul>
          {stops.map(({ to, label }, index) => (
            <li key={to}>
              <NavLink to={to} end={to === '/' || to === '/profile'} viewTransition className="group relative flex items-center gap-4 py-3 text-lead font-bold">
                {index > 0 && <span aria-hidden="true" className="absolute bottom-1/2 left-[0.5625rem] h-full w-0.5 bg-panel-line" />}
                <span aria-hidden="true" className="relative size-5 rounded-full border-4 border-panel-muted bg-panel group-aria-[current=page]:border-signal" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-panel-line pt-5">
          {user && <Button variant="panel" icon={LuLogOut} onClick={signOut}>Sign out</Button>}
          {!user && ready && (
            <div className="flex gap-3">
              <Button variant="panel" to="/login">Sign in</Button>
              <Button variant="primary" to="/signup">Create account</Button>
            </div>
          )}
          <ThemeSwitch />
        </div>
      </div>
    </nav>
  );
};

const Header = () => {
  const { user, ready: known, error } = useUser();
  // Signing in is still possible when the first check failed.
  const ready = known || Boolean(error);
  const { key } = useLocation();
  // Remembers the page it was opened on, so moving to another page closes it.
  const [openedAt, setOpenedAt] = useState(null);
  const menuButton = useRef(null);
  const menuOpen = openedAt === key;
  const links = LINKS[user?.role ?? 'guest'];

  return (
    <header
      className="site-header on-panel sticky top-0 z-40 bg-panel text-panel-ink"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !menuOpen) return;
        setOpenedAt(null);
        menuButton.current.focus();
      }}
    >
      <div className="wrap flex h-16 items-center gap-6">
        <Link to="/" aria-label="NextStop home" className="rounded-control py-1"><Logo /></Link>
        <RouteNav links={links} />
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden lg:block"><ThemeSwitch /></div>
          {user && <AccountMenu user={user} />}
          {!user && ready && (
            <div className="hidden items-center gap-2 lg:flex">
              <Button size="sm" variant="panel" to="/login">Sign in</Button>
              <Button size="sm" variant="primary" to="/signup">Create account</Button>
            </div>
          )}
          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setOpenedAt(menuOpen ? null : key)}
            className="-mr-2 grid size-11 place-items-center rounded-control lg:hidden"
          >
            {menuOpen ? <LuX aria-hidden="true" className="size-6" /> : <LuMenu aria-hidden="true" className="size-6" />}
          </button>
        </div>
      </div>
      {menuOpen && <MobileMenu links={links} user={user} ready={ready} />}
    </header>
  );
};

export default Header;
