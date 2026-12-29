import Button from './Button.jsx';
import Notice from './Notice.jsx';

const Message = ({ title, headingLevel: Heading = 'h2', children, action, ...props }) => (
  <div className="max-w-2xl py-12" {...props}>
    <Heading className="text-section">{title}</Heading>
    {children && <p className="mt-5 max-w-[46ch] text-lead text-muted">{children}</p>}
    <div className="mt-7 flex flex-wrap gap-2 empty:hidden">{action}</div>
  </div>
);

// `headingLevel` is h1 when the message is the whole page.
export const EmptyState = (props) => <Message {...props} />;

export const ErrorState = ({ error, onRetry, title = 'This didn’t load', action, ...props }) => (
  <Message
    role="alert"
    title={title}
    action={(
      <>
        {onRetry && error?.status !== 404 && <Button onClick={onRetry}>Try again</Button>}
        {action}
      </>
    )}
    {...props}
  >
    {error?.message}
  </Message>
);

// For a page that loads `data`. If only a refresh failed, what was there stays, with a note.
export const LoadError = ({ data, error, onRetry, ...props }) => {
  if (!error) return null;
  if (!data) return <ErrorState error={error} onRetry={onRetry} {...props} />;
  return (
    <Notice tone="error" className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <span>This may be out of date. {error.message}</span>
      <Button variant="soft" size="sm" onClick={onRetry}>Refresh</Button>
    </Notice>
  );
};

export const Skeleton = ({ className = '' }) => <div aria-hidden="true" className={`skeleton ${className}`} />;

// Rows of placeholders, with one message for screen readers.
export const LoadingRows = ({ count = 4, label = 'Loading', className = 'h-28' }) => (
  <div role="status" className="grid gap-3">
    <span className="sr-only">{label}</span>
    {Array.from({ length: count }, (_, index) => <Skeleton key={index} className={className} />)}
  </div>
);
