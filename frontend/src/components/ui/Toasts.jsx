import { useEffect, useSyncExternalStore } from 'react';
import { LuCircleAlert, LuCircleCheck, LuX } from 'react-icons/lu';
import { dismiss, getToasts, subscribe } from '../../utils/toast.js';

const Toast = ({ id, tone, message }) => {
  // Errors stay longer, because they usually need a reaction.
  useEffect(() => {
    const timer = setTimeout(() => dismiss(id), tone === 'error' ? 9000 : 4500);
    return () => clearTimeout(timer);
  }, [id, tone]);

  const Icon = tone === 'error' ? LuCircleAlert : LuCircleCheck;
  return (
    <div className="toast pointer-events-auto flex items-start gap-3 rounded-control border-2 border-panel-line bg-panel py-2 pr-2 pl-4 text-panel-ink shadow-overlay">
      <Icon aria-hidden="true" className="mt-2.5 size-5 shrink-0 text-signal" />
      <p className="grow py-2 text-small font-semibold">
        {tone === 'error' && <span className="sr-only">Error: </span>}
        {message}
      </p>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => dismiss(id)}
        className="grid size-10 shrink-0 place-items-center rounded-control hover:bg-panel-raised"
      >
        <LuX aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
};

const Toasts = () => {
  const toasts = useSyncExternalStore(subscribe, getToasts);
  return (
    <div
      role="status"
      className="on-panel pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96"
    >
      {toasts.map((toast) => <Toast key={toast.id} {...toast} />)}
    </div>
  );
};

export default Toasts;
