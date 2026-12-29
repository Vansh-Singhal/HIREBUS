import usePageTitle from '../../hooks/usePageTitle.js';
import Button from '../ui/Button.jsx';

const NotFound = () => {
  usePageTitle('Page not found');
  return (
    <div className="wrap pt-14 sm:pt-20">
      <svg viewBox="0 0 640 72" aria-hidden="true" className="w-full max-w-3xl" fill="none">
        <path d="M14 36H410" stroke="var(--ink)" strokeWidth="10" />
        <path d="M430 36H626" stroke="var(--edge)" strokeWidth="10" strokeDasharray="4 18" strokeLinecap="round" />
        {[14, 146, 278].map((x) => <circle key={x} cx={x === 14 ? 20 : x} cy="36" r="14" fill="var(--surface)" stroke="var(--ink)" strokeWidth="8" />)}
        <circle cx="410" cy="36" r="24" fill="var(--signal)" stroke="var(--ink)" strokeWidth="10" />
      </svg>
      <h1 className="mt-10 text-title">There’s no stop at this address</h1>
      <p className="mt-3 max-w-xl text-lead text-muted">The page may have moved, or the link may have a typing mistake.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="primary" to="/">Go to the home page</Button>
        <Button to="/jobs">See all jobs</Button>
      </div>
    </div>
  );
};

export default NotFound;
