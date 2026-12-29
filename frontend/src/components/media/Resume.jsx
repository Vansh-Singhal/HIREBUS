import { useEffect, useState } from 'react';
import { LuDownload, LuExternalLink } from 'react-icons/lu';
import { useGetResumeQuery, useLazyGetResumeQuery } from '../../redux/userApi.js';
import toast from '../../utils/toast.js';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';
import { ErrorState, Skeleton } from '../ui/States.jsx';

// Phones often can't show a PDF inside a page.
const canShowPdf = navigator.pdfViewerEnabled ?? true;

// The first page of a resume, on paper. It opens the whole document over the page.
const Resume = ({ userId, name }) => {
  const { data, error, isFetching, refetch } = useGetResumeQuery({ userId });
  const [getFresh] = useLazyGetResumeQuery();
  const [imageFailed, setImageFailed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // A frame can't tell that its file is missing, so this asks.
  const [missingUrl, setMissingUrl] = useState(null);
  const url = data?.url;
  useEffect(() => {
    if (!url) return undefined;
    const leaving = new AbortController();
    fetch(url, { method: 'HEAD', signal: leaving.signal })
      .then(({ status }) => status === 404 && setMissingUrl(url))
      // Not being able to ask says nothing about the file.
      .catch(() => {});
    return () => leaving.abort();
  }, [url]);

  // Links stop working after a few minutes, so each click asks for a new one. `purpose`
  // keeps it apart from the document on screen, which would otherwise reload.
  const open = async (key) => {
    // Opened before waiting, or the browser would block it as a pop-up.
    // An old resume has no link that downloads, and opening it here would leave the app.
    const tab = key === 'url' || !data.downloadUrl ? window.open('', '_blank') : null;
    try {
      const fresh = await getFresh({ userId, purpose: 'open' }).unwrap();
      if (tab) tab.location.replace(fresh.url);
      else window.location.assign(fresh.downloadUrl);
    } catch (failure) {
      tab?.close();
      toast.error(failure.message);
    }
  };

  if (error) return <ErrorState error={error} onRetry={refetch} title="The resume didn’t open" headingLevel="p" />;
  if (url && missingUrl === url) {
    return <ErrorState error={{ status: 404, message: 'The file is missing. A new upload replaces it.' }} title="This resume is no longer available" headingLevel="p" />;
  }
  if (!data) return isFetching ? <Skeleton className="h-96 max-w-95" /> : null;

  const picture = !imageFailed && data.previewUrl;
  return (
    <>
      <button type="button" className="resume" onClick={() => setIsOpen(true)}>
        <span className="paper" aria-hidden="true">
          {picture
            ? <img src={picture} alt="" onError={() => setImageFailed(true)} />
            : [70, 95, 88, 92, 40, 90, 96, 85].map((width, index) => <i key={index} style={{ width: `${width}%` }} />)}
        </span>
        <span className="mt-4 flex items-baseline justify-between gap-4">
          <span className="sr-only">Open </span>
          <span className="min-w-0 truncate font-semibold">{data.name}</span>
          <span aria-hidden="true" className="text-accent">Open</span>
        </span>
      </button>
      <Dialog open={isOpen} onClose={() => setIsOpen(false)} title={`Resume of ${name}`} wide>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button variant="soft" size="sm" icon={LuExternalLink} onClick={() => open('url')}>Open in a tab</Button>
          <Button variant="soft" size="sm" icon={LuDownload} onClick={() => open('downloadUrl')}>Download</Button>
        </div>
        {canShowPdf || !picture ? (
          <iframe src={data.url} title={`Resume of ${name}`} className="h-[70dvh] w-full rounded-3xl bg-white" />
        ) : (
          <img src={picture} alt={`First page of the resume of ${name}`} className="w-full rounded-3xl bg-white" />
        )}
      </Dialog>
    </>
  );
};

export default Resume;
