import { useState } from 'react';
import { LuExternalLink } from 'react-icons/lu';
import { mediaKind, shortUrl } from '../../utils/format.js';
import Lightbox from './Lightbox.jsx';
import MediaTile from './MediaTile.jsx';

// A candidate's projects, on their own profile and for recruiters reviewing them.
const Portfolio = ({ items, name }) => {
  const [open, setOpen] = useState(null);

  return (
    <>
      <ul className="works">
        {items.map((item, index) => (
          <li key={item._id} className="min-w-0">
            <button
              type="button"
              data-cursor={item.kind === 'video' ? 'Play' : 'View'}
              onClick={() => setOpen(index)}
              aria-label={`${mediaKind(item)}, open ${item.title}`}
              className="zooms"
            >
              <MediaTile item={item} sizes="(min-width: 640px) 360px, 100vw" className="size-full" />
            </button>
            <h3 className="mt-4 text-row">{item.title}</h3>
            {item.description && <p className="mt-1 text-small text-muted">{item.description}</p>}
            {item.link && (
              <a href={item.link} target="_blank" rel="noreferrer nofollow" className="text-link mt-1.5 inline-flex max-w-full items-center gap-1.5 py-1 text-small">
                <span className="truncate">{shortUrl(item.link)}</span>
                <LuExternalLink aria-hidden="true" className="size-4 shrink-0" />
              </a>
            )}
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={open} onMove={setOpen} label={`Portfolio of ${name}`} />
    </>
  );
};

export default Portfolio;
