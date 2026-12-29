import { useRouteError } from 'react-router-dom';
import Button from '../ui/Button.jsx';

// Shown if a page crashes, or if its code can't be downloaded after a new release.
const RouteError = () => {
  const error = useRouteError();
  console.error(error);
  return (
    <main className="wrap pt-20">
      <h1 className="text-title">Something went wrong on this page</h1>
      <p className="mt-3 max-w-xl text-lead text-muted">Reloading usually fixes it.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => window.location.reload()}>Reload</Button>
        <Button href="/">Go to the home page</Button>
      </div>
    </main>
  );
};

export default RouteError;
