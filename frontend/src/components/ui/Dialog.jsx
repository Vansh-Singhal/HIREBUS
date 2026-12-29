import { useEffect, useRef } from 'react';
import { LuX } from 'react-icons/lu';
import { IconButton } from './Button.jsx';

// The browser's own dialog: it keeps focus inside, closes on Escape and gives focus back.
// `locked` keeps it open while something is being done.
const Dialog = ({ open, onClose, title, wide = false, locked = false, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // The browser lets a page refuse the first Escape (onCancel) but not the second,
  // unless the key press itself is refused.
  useEffect(() => {
    if (!open || !locked) return undefined;
    const refuse = (event) => event.key === 'Escape' && event.preventDefault();
    document.addEventListener('keydown', refuse);
    return () => document.removeEventListener('keydown', refuse);
  }, [open, locked]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onCancel={(event) => locked && event.preventDefault()}
      // The second half of a double click on the button that opened this doesn't count.
      onClick={(event) => event.target === ref.current && event.detail < 2 && !locked && ref.current.close()}
      className={`sheet max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-panel bg-surface text-ink shadow-overlay ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
    >
      {open && (
        <div className="p-5 sm:p-7">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="pt-1.5 text-heading">{title}</h2>
            <IconButton label="Close" icon={LuX} className="-mr-2" disabled={locked} onClick={() => ref.current.close()} />
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
};

export default Dialog;
