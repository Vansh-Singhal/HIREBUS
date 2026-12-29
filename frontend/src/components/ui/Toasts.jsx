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
    <div className="toast pointer-events-auto">
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      <p>
        {tone === 'error' && <span className="sr-only">Error: </span>}
        {message}
      </p>
      <button type="button" aria-label="Dismiss" onClick={() => dismiss(id)} className="grid size-11 shrink-0 place-items-center rounded-full">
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
      className="toasts pointer-events-none fixed inset-x-4 bottom-6 z-50 flex flex-col items-center gap-2"
    >
      {toasts.map((toast) => <Toast key={toast.id} {...toast} />)}
    </div>
  );
};

export default Toasts;
