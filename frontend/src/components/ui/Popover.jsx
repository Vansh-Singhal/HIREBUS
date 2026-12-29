import { useEffect, useRef, useState } from 'react';

// A button with a small panel under it. `children` is a function that receives `close`.
const Popover = ({ id, label, button, buttonClass, className = '', children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => !ref.current.contains(event.target) && setOpen(false);
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return (
    <div
      ref={ref}
      className={`relative ${className}`}
      onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && close()}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        close();
        ref.current.querySelector('button').focus();
      }}
    >
      <button type="button" aria-expanded={open} aria-controls={id} aria-label={label} title={label} onClick={() => setOpen(!open)} className={buttonClass}>
        {button}
      </button>
      {open && <div id={id} className="popover glass">{children(close)}</div>}
    </div>
  );
};

export default Popover;
