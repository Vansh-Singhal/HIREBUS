import { LuArrowLeft } from 'react-icons/lu';
import usePageTitle from '../../hooks/usePageTitle.js';
import Link from './Link.jsx';

export const BackLink = ({ to, children }) => (
  <Link to={to} className="group mb-3 inline-flex min-h-11 items-center gap-2 text-small text-muted transition-colors hover:text-ink">
    <LuArrowLeft aria-hidden="true" className="size-5 transition-transform group-hover:-translate-x-1" />
    {children}
  </Link>
);

// The top of an inner page: where you came from, the title and the main action.
const PageHead = ({ title, pageTitle = title, back, action, transitionName, children }) => {
  usePageTitle(pageTitle);
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="min-w-0">
        {back && <BackLink to={back.to}>{back.label}</BackLink>}
        <h1 className="w-fit" style={{ viewTransitionName: transitionName }}>{title}</h1>
        {children && <div className="mt-5 text-lead text-muted">{children}</div>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </header>
  );
};

export default PageHead;
