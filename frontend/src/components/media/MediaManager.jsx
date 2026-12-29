import { useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight, LuPencil, LuTrash2 } from 'react-icons/lu';
import useUpload from '../../hooks/useUpload.js';
import { IMAGE_ACCEPT, VIDEO_ACCEPT } from '../../utils/files.js';
import toast from '../../utils/toast.js';
import { IconButton } from '../ui/Button.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import FileButton from '../ui/FileButton.jsx';
import ProgressBar from '../ui/ProgressBar.jsx';
import MediaTile from './MediaTile.jsx';

const move = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

const EMPTY = [];

// Adds, reorders, edits and deletes media. Used for company galleries and portfolios.
// `onAdd(file, onProgress)`, `onReorder(ids)` and `onDelete(item)` return promises.
const MediaManager = ({ items = EMPTY, limits, limitText, addLabel, nameOf, onPick, onAdd, onReorder, onEdit, onDelete }) => {
  // Ids in the order just chosen. It shows straight away, and goes back if it can't be saved.
  const [draft, setDraft] = useState(null);
  const saving = useRef({ busy: false, next: null });
  const [dragged, setDragged] = useState(null);
  const [removing, setRemoving] = useState(null);
  const upload = useUpload(['image', 'video']);
  if (draft && String(draft) === String(items.map(({ _id }) => _id))) setDraft(null);
  const shown = draft
    ? [...draft.map((id) => items.find(({ _id }) => _id === id)).filter(Boolean), ...items.filter(({ _id }) => !draft.includes(_id))]
    : items;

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

  const reorder = async (from, to) => {
    if (to < 0 || to >= shown.length || from === to) return;
    const order = move(shown, from, to).map(({ _id }) => _id);
    setDraft(order);
    // One request at a time, so an older order can never arrive last.
    const queue = saving.current;
    queue.next = order;
    if (queue.busy) return;
    queue.busy = true;
    try {
      while (queue.next) {
        const next = queue.next;
        queue.next = null;
        await onReorder(next);
      }
    } catch (error) {
      queue.next = null;
      setDraft(null);
      toast.error(error.message);
    } finally {
      queue.busy = false;
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <FileButton
          accept={`${IMAGE_ACCEPT},${VIDEO_ACCEPT}`}
          label={addLabel}
          busy={upload.busy}
          disabled={isFull}
          onPick={pick}
        />
        <p className="text-small text-muted">{limitText}</p>
      </div>

      {upload.busy && (
        <div className="mt-4 max-w-sm">
          <ProgressBar value={upload.value} label="Upload progress" />
          <p className="mt-1.5 text-small font-semibold">{upload.label}</p>
        </div>
      )}
      <p role="alert" className="mt-3 text-small font-semibold text-bad empty:hidden">{upload.error}</p>

      {shown.length > 0 && (
        <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {shown.map((item, index) => {
            const name = nameOf(item, index);
            return (
              <li
                key={item._id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move';
                  setDragged(index);
                }}
                onDragEnd={() => setDragged(null)}
                onDragOver={(event) => dragged !== null && event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragged !== null) reorder(dragged, index);
                }}
                className={`overflow-hidden rounded-control border-2 border-hairline bg-surface ${dragged === index ? 'opacity-50' : 'pointer-fine:cursor-grab'}`}
              >
                <MediaTile item={item} sizes="(min-width: 640px) 260px, 50vw" className="pointer-events-none aspect-4/3 w-full" />
                <p className="truncate px-3 pt-2 text-small font-semibold">{name}</p>
                <div className="flex flex-wrap justify-between p-1">
                  <span className="flex">
                    <IconButton label={`Move ${name} earlier`} icon={LuArrowLeft} disabled={index === 0} onClick={() => reorder(index, index - 1)} className="max-sm:size-9" />
                    <IconButton label={`Move ${name} later`} icon={LuArrowRight} disabled={index === shown.length - 1} onClick={() => reorder(index, index + 1)} className="max-sm:size-9" />
                  </span>
                  <span className="flex">
                    <IconButton label={`Edit ${name}`} icon={LuPencil} onClick={() => onEdit(item)} className="max-sm:size-9" />
                    <IconButton label={`Delete ${name}`} icon={LuTrash2} onClick={() => setRemoving(item)} className="max-sm:size-9" />
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}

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
