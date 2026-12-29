import { useState } from 'react';
import { mediaKind } from '../../utils/format.js';
import Lightbox from './Lightbox.jsx';
import MediaTile from './MediaTile.jsx';

// On wide screens the first picture covers four squares of a four-column grid, and the
// last one stretches so that its row has no hole.
const STRETCH = {
  2: { span: 'sm:col-span-2', shape: 'sm:aspect-8/3' },
  3: { span: 'sm:col-span-3', shape: 'sm:aspect-4/1' },
  4: { span: 'sm:col-span-4', shape: 'sm:aspect-16/3' },
};
const stretchFor = (count) => (count > 3 ? STRETCH[1 + ((13 - count) % 4)] : null);

// A company's photos and video. Each one opens the lightbox.
const Gallery = ({ items, name }) => {
  const [open, setOpen] = useState(null);
  if (!items?.length) return null;

  // One, two or three pictures fill the first row on their own.
  const lead = items.length > 3 ? 'sm:col-span-2 sm:row-span-2' : '';
  const columns = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-2 sm:grid-cols-3' }[items.length] ?? 'grid-cols-2 sm:grid-cols-4';

  const stretch = stretchFor(items.length);
  const isLast = (index) => index > 0 && index === items.length - 1;

  return (
    <>
      <ul className={`grid gap-2 sm:gap-3 ${columns}`}>
        {items.map((item, index) => (
          <li key={item._id} className={index === 0
              ? `${lead} ${items.length > 1 && items.length % 2 ? 'max-sm:col-span-2' : ''}`
              : isLast(index) ? stretch?.span : ''}>
            <button
              type="button"
              data-cursor={item.kind === 'video' ? 'Play' : 'View'}
              onClick={() => setOpen(index)}
              aria-label={`${mediaKind(item)}, open ${index + 1} of ${items.length}${item.caption ? `: ${item.caption}` : ''}`}
              className={`media-tile relative block size-full overflow-hidden rounded-control ${items.length === 1 ? 'aspect-video' : 'aspect-4/3'} ${isLast(index) ? stretch?.shape ?? '' : ''}`}
            >
              <MediaTile
                item={item}
                sizes={index === 0 ? `(min-width: 640px) 600px, ${items.length % 2 ? '100vw' : '50vw'}` : '(min-width: 640px) 300px, 50vw'}
                className="absolute inset-0 size-full"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={open} onMove={setOpen} label={`Photos and video from ${name}`} />
    </>
  );
};

export default Gallery;
