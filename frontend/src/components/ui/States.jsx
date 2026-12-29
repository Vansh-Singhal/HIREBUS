import Button from './Button.jsx';

const Track = ({ broken = false }) => (
  <svg viewBox="0 0 160 24" aria-hidden="true" className="mx-auto h-6 w-40" fill="none">
    <path d={broken ? 'M12 12h50M98 12h50' : 'M12 12h136'} stroke="var(--edge)" strokeWidth="4" strokeLinecap="round" strokeDasharray={broken ? undefined : '1 9'} />
    <circle cx="12" cy="12" r="7" stroke="var(--ink)" strokeWidth="4" fill="var(--surface)" />
    <circle cx="148" cy="12" r="7" stroke="var(--ink)" strokeWidth="4" fill="var(--signal)" />
  </svg>
);

export const EmptyState = ({ title, children, action }) => (
  <div className="rounded-panel border-2 border-dashed border-hairline px-5 py-12 text-center">
    <Track />
    <h2 className="mt-5 text-heading">{title}</h2>
    {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
    {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
  </div>
);

export const ErrorState = ({ error, onRetry, title = 'This didn’t load', action }) => (
  <div role="alert" className="rounded-panel border-2 border-hairline bg-surface px-5 py-12 text-center">
    <Track broken />
    <h2 className="mt-5 text-heading">{title}</h2>
    <p className="mx-auto mt-2 max-w-md text-muted">{error?.message}</p>
    <div className="mt-6 flex flex-wrap justify-center gap-3">
      {onRetry && error?.status !== 404 && <Button onClick={onRetry}>Try again</Button>}
      {action}
    </div>
  </div>
);

export const Skeleton = ({ className = '' }) => <div aria-hidden="true" className={`skeleton rounded-control ${className}`} />;

// Rows of placeholders, with one message for screen readers.
export const LoadingRows = ({ count = 4, label = 'Loading', className = 'h-28' }) => (
  <div role="status" className="grid gap-3">
    <span className="sr-only">{label}</span>
    {Array.from({ length: count }, (_, index) => <Skeleton key={index} className={className} />)}
  </div>
);
