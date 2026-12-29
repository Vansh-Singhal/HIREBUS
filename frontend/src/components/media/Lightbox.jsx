import { useEffect, useRef, useState } from 'react';
import { LuChevronLeft, LuChevronRight, LuExternalLink, LuVideoOff, LuX } from 'react-icons/lu';
import { IconButton } from '../ui/Button.jsx';
import Photo from './Photo.jsx';

const Video = ({ item }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <p role="alert" className="flex flex-col items-center gap-3 text-panel-muted">
        <LuVideoOff aria-hidden="true" className="size-8" /> This video can’t be played
      </p>
    );
  }
  return (
    <video src={item.url} poster={item.poster ?? undefined} controls playsInline onError={() => setFailed(true)} className="max-h-full max-w-full rounded-control">
      <track kind="captions" />
    </video>
  );
};

// Full-screen viewer. Arrow keys move, Escape closes, and focus goes back to the thumbnail.
// `index` is null while it is closed.
const Lightbox = ({ items, index, onMove, label }) => {
  const ref = useRef(null);
  const open = index !== null;
  const item = open ? items[index] : null;
  const many = items.length > 1;

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const step = (by) => onMove((index + by + items.length) % items.length);

  const onKeyDown = (event) => {
    // A focused video uses the arrow keys itself.
    if (!many || event.target.tagName === 'VIDEO') return;
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  const text = item?.title || item?.caption;
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={() => onMove(null)}
      onKeyDown={onKeyDown}
      className="sheet on-panel m-0 h-dvh max-h-none w-screen max-w-none bg-panel text-panel-ink"
    >
      {item && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between py-2 pr-2 pl-5">
            <p aria-live="polite" className="text-small font-bold tabular-nums">{index + 1} of {items.length}</p>
            <IconButton label="Close" icon={LuX} className="hover:bg-panel-raised" onClick={() => ref.current.close()} />
          </div>

          <div className="relative flex min-h-0 grow items-center justify-center px-2 sm:px-20">
            {item.kind === 'video' ? (
              <Video key={item._id} item={item} />
            ) : (
              <Photo key={item._id} item={item} alt={text || 'Photo'} eager className="h-auto max-h-full w-auto max-w-full rounded-control object-contain" />
            )}
            {many && (
              <>
                <IconButton label="Previous" icon={LuChevronLeft} onClick={() => step(-1)} className="absolute left-3 bg-panel-raised hover:bg-panel-line" />
                <IconButton label="Next" icon={LuChevronRight} onClick={() => step(1)} className="absolute right-3 bg-panel-raised hover:bg-panel-line" />
              </>
            )}
          </div>

          <div className="mx-auto min-h-24 w-full max-w-3xl px-5 py-4 text-center">
            {text && <p className="font-bold">{text}</p>}
            {item.description && <p className="mt-1 text-small text-panel-muted">{item.description}</p>}
            {item.link && (
              <a href={item.link} target="_blank" rel="noreferrer nofollow" className="text-link mt-2 inline-flex items-center gap-1.5 text-small font-bold">
                Open project <LuExternalLink aria-hidden="true" className="size-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};

export default Lightbox;
