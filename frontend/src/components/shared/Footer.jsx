import useUser from '../../hooks/useUser.js';
import Link from '../ui/Link.jsx';

const Footer = () => {
  const { user } = useUser();
  const links = [
    { to: '/jobs', label: 'Jobs' },
    { to: '/browse', label: 'Companies' },
    { to: '/about', label: 'About' },
    user ? { to: '/profile', label: 'Profile' } : { to: '/login', label: 'Sign in' },
  ];

  return (
    <footer className="wrap flex flex-wrap items-center gap-x-6 py-6 text-small text-muted">
      <nav aria-label="Footer">
        <ul className="flex flex-wrap gap-x-6">
          {links.map(({ to, label }) => <li key={to}><Link to={to} className="flex min-h-11 items-center transition-colors hover:text-ink">{label}</Link></li>)}
        </ul>
      </nav>
      <p className="sm:ml-auto">
        A personal project by Vansh Singhal.{' '}
        <a href="https://github.com/Vansh-Singhal/HIREBUS" target="_blank" rel="noreferrer" className="text-link inline-block py-2 text-ink">Source code</a>
      </p>
    </footer>
  );
};

export default Footer;
