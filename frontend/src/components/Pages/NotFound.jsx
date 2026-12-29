import Button from '../ui/Button.jsx';
import PageHead from '../ui/PageHead.jsx';

const NotFound = () => (
  <div className="wrap page">
    <PageHead title="There’s no stop at this address" pageTitle="Page not found">
      The page may have moved, or the link may have a typing mistake.
    </PageHead>
    <div className="flex flex-wrap gap-2">
      <Button to="/">Go to the home page</Button>
      <Button variant="soft" to="/jobs">See all jobs</Button>
    </div>
  </div>
);

export default NotFound;
