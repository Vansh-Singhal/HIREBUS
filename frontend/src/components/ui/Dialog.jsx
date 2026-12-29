import { useEffect, useRef } from 'react';
import { LuX } from 'react-icons/lu';
import { animate } from '../../utils/motion.js';
import { IconButton } from './Button.jsx';

// Grows the dialog out of the button or picture that opened it.
const growFrom = (dialog, opener) => {
  const box = dialog.getBoundingClientRect();
  const from = opener?.getBoundingClientRect();
  if (!from?.width || !box.width) return;
  const x = from.left + from.width / 2 - box.left - box.width / 2;
  const y = from.top + from.height / 2 - box.top - box.height / 2;
  const scale = `scale(${Math.max(0.08, from.width / box.width)}, ${Math.max(0.05, from.height / box.height)})`;
  animate(dialog, [{ transform: `translate(${x}px, ${y}px) ${scale}`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 520 });
};

// The browser's own dialog: it keeps focus inside, closes on Escape and gives focus back.
// `locked` keeps it open while something is being done.
const Dialog = ({ open, onClose, title, wide = false, locked = false, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      const opener = document.activeElement;
      dialog.showModal();
      growFrom(dialog, opener);
    }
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
      className={`sheet ${wide ? 'wide' : ''}`}
    >
      {open && (
        <>
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="pt-1.5 text-heading">{title}</h2>
            <IconButton label="Close" icon={LuX} className="-mt-1 -mr-2" disabled={locked} onClick={() => ref.current.close()} />
          </div>
          {children}
        </>
      )}
    </dialog>
  );
};

export default Dialog;
