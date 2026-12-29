import { useState } from 'react';
import { LuPlay } from 'react-icons/lu';
import { mediaKind } from '../../utils/format.js';
import Photo from './Photo.jsx';

// A picture from the video. If it can't be made, the dark tile and the play sign remain.
const Poster = ({ item, alt }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="block size-full" />;
  return <img src={item.poster} alt={alt} loading="lazy" width={item.width} height={item.height} onError={() => setFailed(true)} className="size-full object-cover" />;
};

// The picture shown for an item in a grid. A video shows its poster with a play sign.
const MediaTile = ({ item, alt = '', sizes, className = '' }) => {
  if (item.kind !== 'video') return <Photo item={item} alt={alt} sizes={sizes} className={`object-cover ${className}`} />;
  return (
    <span className={`relative block bg-panel ${className}`}>
      {item.poster
        ? <Poster item={item} alt={alt} />
        : <video src={item.url} muted preload="metadata" tabIndex={-1} aria-label={alt || 'Video'} className="size-full object-cover" />}
      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-[0.25rem] bg-panel px-2 py-1 text-tiny font-bold text-panel-ink">
        <LuPlay aria-hidden="true" className="size-3.5 fill-signal text-signal" />
        {mediaKind(item)}
      </span>
    </span>
  );
};

export default MediaTile;
