import { useSelector } from 'react-redux';

// Shown when the first answer from the API takes a while.
const WakeNotice = () => {
  const isSlow = useSelector((state) => state.server === 'slow');
  return (
    <div role="status">
      {isSlow && (
        <div className="border-b-2 border-hairline bg-surface">
          <div className="wrap flex items-center gap-4 py-3">
            <span aria-hidden="true" className="wake-line relative block h-1 w-20 shrink-0 rounded-full bg-hairline">
              <span className="wake-dot absolute -top-1.5 left-0 size-4 rounded-full border-4 border-ink bg-signal" />
            </span>
            <p className="text-small">
              <strong>The server is starting up.</strong> It sleeps when nobody is using it, so the first visit can take
              up to a minute. The page fills in by itself.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WakeNotice;
