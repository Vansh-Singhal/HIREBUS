import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import Button from './Button.jsx';

// `linkTo(page)` returns the address of a page, so each one can be shared and opened in a tab.
const Pagination = ({ page, pages, linkTo }) => (pages > 1 ? (
  <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4">
    {page > 1
      ? <Button to={linkTo(page - 1)} icon={LuChevronLeft} rel="prev">Previous</Button>
      : <span className="w-28" />}
    <p className="text-small font-semibold text-muted">Page {page} of {pages}</p>
    {page < pages
      ? <Button to={linkTo(page + 1)} rel="next">Next <LuChevronRight aria-hidden="true" /></Button>
      : <span className="w-28" />}
  </nav>
) : null);

export default Pagination;
