import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import Button from './Button.jsx';

// `linkTo(page)` returns the address of a page, so each one can be shared and opened in a tab.
const Pagination = ({ page, pages, linkTo }) => (pages > 1 ? (
  <nav aria-label="Pages" className="mt-10 flex items-center justify-between gap-4">
    {page > 1
      ? <Button variant="soft" size="sm" to={linkTo(page - 1)} icon={LuArrowLeft} rel="prev">Previous</Button>
      : <span className="w-28" />}
    <p className="text-small text-muted">Page {page} of {pages}</p>
    {page < pages
      ? <Button variant="soft" size="sm" to={linkTo(page + 1)} rel="next">Next <LuArrowRight aria-hidden="true" className="go" /></Button>
      : <span className="w-28" />}
  </nav>
) : null);

export default Pagination;
