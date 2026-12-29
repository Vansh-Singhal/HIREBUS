import { useLayoutEffect, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import useDraft from '../../hooks/useDraft.js';
import useUpload from '../../hooks/useUpload.js';
import { IMAGE_ACCEPT, VIDEO_ACCEPT } from '../../utils/files.js';
import { animate } from '../../utils/motion.js';
import { IconButton } from '../ui/Button.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import FileButton from '../ui/FileButton.jsx';
import ProgressBar from '../ui/ProgressBar.jsx';
import MediaTile from './MediaTile.jsx';

const EMPTY = [];
const idsOf = (items) => items.map(({ _id }) => _id);
const move = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

// Tiles glide to their new places. `droppedRef` holds where a dragged one was let go.
const useGlide = (ref, droppedRef, order) => {
  const places = useRef(new Map());
  useLayoutEffect(() => {
    const before = places.current;
    const tiles = [...ref.current.querySelectorAll('li, .add')];
    places.current = new Map(tiles.map((tile) => [tile.dataset.id, { x: tile.offsetLeft, y: tile.offsetTop }]));
    for (const tile of tiles) {
      const from = before.get(tile.dataset.id);
      const to = places.current.get(tile.dataset.id);
      if (!from) {
        if (before.size) animate(tile, [{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'none' }], { duration: 450 });
        continue;
      }
      const drop = droppedRef.current?.id === tile.dataset.id ? droppedRef.current : { x: 0, y: 0 };
      const [x, y] = [from.x - to.x + drop.x, from.y - to.y + drop.y];
      if (x || y) animate(tile, [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 480 });
    }
    droppedRef.current = null;
  }, [ref, droppedRef, order]);
};

// Lets a mouse or a pen pick a tile up and put it on another one. Everyone else, and every
// keyboard, uses the arrows on the tile.
const startDrag = (event, onDrop) => {
  const tile = event.currentTarget;
  if (event.button || event.pointerType === 'touch' || event.target.closest('button')) return;
  event.preventDefault();
  const start = { x: event.clientX, y: event.clientY };
  const others = [...tile.parentElement.children].filter((other) => other !== tile);
  const leaving = new AbortController();
  const { signal } = leaving;
  let target = null;
  let [x, y] = [0, 0];

  const drag = ({ clientX, clientY }) => {
    [x, y] = [clientX - start.x, clientY - start.y];
    tile.classList.add('is-dragged');
    tile.style.transform = `translate(${x}px, ${y}px) scale(1.04) rotate(${Math.max(-4, Math.min(4, x / 40))}deg)`;
    const under = document.elementsFromPoint(clientX, clientY);
    target = others.find((other) => under.includes(other)) ?? null;
    for (const other of others) other.classList.toggle('is-target', other === target);
  };
  const drop = () => {
    leaving.abort();
    const from = tile.style.transform;
    tile.style.transform = '';
    tile.classList.remove('is-dragged');
    target?.classList.remove('is-target');
    if (target) onDrop({ target: target.dataset.id, x, y });
    else if (from) animate(tile, [{ transform: from }, { transform: 'none' }], { duration: 380 });
  };
  window.addEventListener('pointermove', drag, { signal });
  window.addEventListener('pointerup', drop, { signal });
  window.addEventListener('pointercancel', () => {
    target = null;
    drop();
  }, { signal });
};

const AddTile = ({ children, busy, disabled, onClick }) => (
  <button type="button" disabled={disabled} aria-disabled={busy || undefined} onClick={busy ? undefined : onClick}>
    <LuPlus aria-hidden="true" />{children}
  </button>
);

// Adds, reorders, edits and deletes media. Used for company galleries and portfolios.
// `onAdd(file, onProgress)`, `onReorder(ids)` and `onDelete(item)` return promises.
// With `hasCover`, the first photo is larger and says that it is the cover.
const MediaManager = ({ items = EMPTY, limits, limitText, addLabel, nameOf, onPick, onAdd, onReorder, onEdit, onDelete, hasCover = false }) => {
  const [draft, change] = useDraft(onReorder, idsOf(items));
  const [removing, setRemoving] = useState(null);
  const upload = useUpload(['image', 'video']);
  const tiles = useRef(null);
  const dropped = useRef(null);
  const shown = draft
    ? [...draft.map((id) => items.find(({ _id }) => _id === id)).filter(Boolean), ...items.filter(({ _id }) => !draft.includes(_id))]
    : items;
  useGlide(tiles, dropped, String(idsOf(shown)));

  const count = (kind) => items.filter((item) => item.kind === kind).length;
  const isFull = limits.total
    ? items.length >= limits.total
    : count('image') >= limits.image && count('video') >= limits.video;

  const pick = (file) => {
    const kind = file.type.startsWith('video/') ? 'video' : 'image';
    if (limits[kind] && count(kind) >= limits[kind]) {
      upload.fail(kind === 'video'
        ? 'There is already a video. Delete it to add another.'
        : `There are already ${limits.image} photos. Delete one to add another.`);
      return;
    }
    if (onPick) onPick(file);
    else upload.run(file, onAdd);
  };

  const reorder = (from, to) => {
    if (to >= 0 && to < shown.length && from !== to) change(move(idsOf(shown), from, to));
  };

  return (
    <div>
      <p className="mb-4 text-small text-muted">
        {limitText} <span className="pointer-coarse:hidden">Drag</span><span className="pointer-fine:hidden">Use the arrows</span> to change the order.
      </p>
      <p role="alert" className="mb-4 font-medium text-bad empty:hidden">{upload.error}</p>

      <div ref={tiles} className={`tiles ${hasCover && shown.length > 2 ? 'leads' : ''}`}>
        {shown.length > 0 && (
          <ol>
            {shown.map((item, index) => {
              const name = nameOf(item, index);
              return (
                <li
                  key={item._id}
                  data-id={item._id}
                  onPointerDown={(event) => startDrag(event, ({ target, x, y }) => {
                    dropped.current = { id: item._id, x, y };
                    reorder(index, shown.findIndex(({ _id }) => _id === target));
                  })}
                >
                  <MediaTile item={item} sizes="(min-width: 640px) 600px, 100vw" className="pointer-events-none size-full" />
                  {hasCover && index === 0 && <span className="cover glass">Cover</span>}
                  <div className="tools glass">
                    <IconButton label={`Move ${name} earlier`} icon={LuArrowLeft} disabled={index === 0} onClick={() => reorder(index, index - 1)} />
                    <IconButton label={`Move ${name} later`} icon={LuArrowRight} disabled={index === shown.length - 1} onClick={() => reorder(index, index + 1)} />
                    <IconButton label={`Edit ${name}`} icon={LuPencil} onClick={() => onEdit(item)} />
                    <IconButton label={`Delete ${name}`} icon={LuTrash2} onClick={() => setRemoving(item)} />
                  </div>
                  <p>{name}</p>
                </li>
              );
            })}
          </ol>
        )}
        {!isFull && (
          <div className="add" data-id="add">
            {upload.busy ? (
              <div className="w-full self-center px-6">
                <ProgressBar value={upload.value} label="Upload progress" />
                <p className="mt-2 text-center text-small">{upload.label}</p>
              </div>
            ) : null}
            <div className={upload.busy ? 'hidden' : 'contents'}>
              <FileButton as={AddTile} accept={`${IMAGE_ACCEPT},${VIDEO_ACCEPT}`} label={addLabel} busy={upload.busy} onPick={pick} />
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title="Delete this file?"
        confirmLabel="Delete"
        onConfirm={() => onDelete(removing)}
      >
        <p>It is removed for good, and it stops showing everywhere.</p>
      </ConfirmDialog>
    </div>
  );
};

export default MediaManager;
