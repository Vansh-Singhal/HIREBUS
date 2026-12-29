import { useState } from 'react';
import { mediaKind } from '../../utils/format.js';
import Lightbox from './Lightbox.jsx';
import MediaTile from './MediaTile.jsx';

const PER_ROW = 4;

// Up to four in a row, and never one alone on the second.
const rowsOf = (items) => {
  if (items.length <= PER_ROW) return [items];
  const half = Math.ceil(items.length / 2);
  return [items.slice(0, half), items.slice(half)];
};

// A company's photos and video, side by side. Each one opens the lightbox.
// With `lead`, the first one is as wide as the page.
const Gallery = ({ items, name, lead = false }) => {
  const [open, setOpen] = useState(null);
  if (!items?.length) return null;

  const rows = lead ? [items.slice(0, 1), ...rowsOf(items.slice(1))] : rowsOf(items);
  return (
    <>
      {rows.filter((row) => row.length).map((row) => (
        <ul key={row[0]._id} className="strip stacks">
          {row.map((item) => {
            const index = items.indexOf(item);
            return (
              <li key={item._id} style={{ viewTransitionName: lead && index === 0 ? 'picture' : undefined }}>
                <button
                  type="button"
                  data-cursor={item.kind === 'video' ? 'Play' : 'View'}
                  onClick={() => setOpen(index)}
                  aria-label={`${mediaKind(item)}, open ${index + 1} of ${items.length}${item.caption ? `: ${item.caption}` : ''}`}
                  className="block size-full"
                >
                  <MediaTile item={item} sizes={`(min-width: 640px) ${Math.round(90 / row.length)}vw, 100vw`} className="size-full" />
                </button>
              </li>
            );
          })}
        </ul>
      ))}
      <Lightbox items={items} index={open} onMove={setOpen} label={`Photos and video from ${name}`} />
    </>
  );
};

export default Gallery;
