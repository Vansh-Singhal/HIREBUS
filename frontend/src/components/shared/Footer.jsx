import useUser from '../../hooks/useUser.js';
import Link from '../ui/Link.jsx';
import Logo from '../ui/Logo.jsx';

const Footer = () => {
  const { user } = useUser();
  const links = [
    { to: '/jobs', label: 'Jobs' },
    { to: '/browse', label: 'Companies' },
    { to: '/about', label: 'About' },
    ...(user ? [{ to: '/profile', label: 'Profile' }] : [{ to: '/login', label: 'Sign in' }]),
  ];

  return (
    <footer className="on-panel mt-20 bg-panel text-panel-ink">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-10">
        <div>
          <Logo />
          <p className="mt-2 text-small text-panel-muted">
            A personal project by Vansh Singhal.{' '}
            <a href="https://github.com/Vansh-Singhal/HIREBUS" target="_blank" rel="noreferrer" className="text-link text-panel-ink">Source code</a>
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 font-bold">
            {links.map(({ to, label }) => <li key={to}><Link to={to} className="inline-block py-1.5 hover:underline">{label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
