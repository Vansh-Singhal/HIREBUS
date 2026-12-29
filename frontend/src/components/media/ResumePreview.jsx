import { useEffect, useState } from 'react';
import { LuDownload, LuExternalLink } from 'react-icons/lu';
import { useGetResumeQuery, useLazyGetResumeQuery } from '../../redux/userApi.js';
import toast from '../../utils/toast.js';
import Button from '../ui/Button.jsx';
import { ErrorState, Skeleton } from '../ui/States.jsx';

// Phones often can't show a PDF inside a page.
const canShowPdf = navigator.pdfViewerEnabled ?? true;

const ResumePreview = ({ userId, name }) => {
  const { data, error, isFetching, refetch } = useGetResumeQuery({ userId });
  const [getFresh] = useLazyGetResumeQuery();
  const [imageFailed, setImageFailed] = useState(false);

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
  // keeps it apart from the preview, which would otherwise reload.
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

  if (error) return <ErrorState error={error} onRetry={refetch} title="The resume didn’t open" />;
  if (url && missingUrl === url) {
    return <ErrorState error={{ status: 404, message: 'The file is missing. A new upload replaces it.' }} title="This resume is no longer available" />;
  }
  if (!data) return isFetching ? <Skeleton className="h-96" /> : null;

  const showPdf = canShowPdf || !data.previewUrl || imageFailed;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <p className="mr-auto min-w-0 truncate font-bold">{data.name}</p>
        <Button size="sm" icon={LuExternalLink} onClick={() => open('url')}>Open in a tab</Button>
        <Button size="sm" icon={LuDownload} onClick={() => open('downloadUrl')}>Download</Button>
      </div>
      {showPdf ? (
        <iframe
          key={userId}
          src={data.url}
          title={`Resume of ${name}`}
          className="h-[70vh] min-h-96 w-full rounded-control border-2 border-hairline bg-white"
        />
      ) : (
        <img
          src={data.previewUrl}
          alt={`First page of the resume of ${name}`}
          onError={() => setImageFailed(true)}
          className="w-full rounded-control border-2 border-hairline bg-white"
        />
      )}
    </div>
  );
};

export default ResumePreview;
