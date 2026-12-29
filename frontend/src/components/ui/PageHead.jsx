import { LuChevronLeft } from 'react-icons/lu';
import usePageTitle from '../../hooks/usePageTitle.js';
import Link from './Link.jsx';

// The top of an inner page: where you came from, the title and the main action.
const PageHead = ({ title, back, action, children }) => {
  usePageTitle(title);
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-8 sm:pt-12">
      <div className="min-w-0 max-w-3xl">
        {back && (
          <Link to={back.to} className="mb-3 -ml-1 inline-flex items-center gap-1 py-1 text-small font-bold text-muted hover:text-ink">
            <LuChevronLeft aria-hidden="true" className="size-4" />
            {back.label}
          </Link>
        )}
        <h1 className="text-title">{title}</h1>
        {children && <div className="mt-3 text-lead wrap-anywhere text-muted">{children}</div>}
      </div>
      {action && <div className="flex flex-wrap gap-3">{action}</div>}
    </header>
  );
};

export default PageHead;
