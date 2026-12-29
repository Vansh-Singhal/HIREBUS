import { useRouteError } from 'react-router-dom';
import Button from '../ui/Button.jsx';

// What a browser says when a page's code can't be downloaded: offline, or a new release.
const DOWNLOAD = /dynamically imported module|importing a module|error loading|failed to fetch|preload css/i;

// Shown in place of a page that crashed or couldn't be downloaded.
const RouteError = () => {
  const error = useRouteError();
  console.error(error);
  const notDownloaded = DOWNLOAD.test(error?.message ?? '');
  return (
    <div className="wrap pt-20">
      <h1 className="text-title">{notDownloaded ? 'This page didn’t download' : 'Something went wrong on this page'}</h1>
      <p className="mt-3 max-w-xl text-lead text-muted">
        {notDownloaded ? 'Check your connection, then reload.' : 'Reloading usually fixes it.'}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => window.location.reload()}>Reload</Button>
        <Button href="/">Go to the home page</Button>
      </div>
    </div>
  );
};

export default RouteError;
