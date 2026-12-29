import { useState } from 'react';
import { LuImageOff } from 'react-icons/lu';

// An uploaded photo in the size the screen needs. `sizes` describes its width on screen,
// as in the HTML attribute. A file that has gone shows `fallback`, or a message.
const Photo = ({ item, alt, sizes = '100vw', className = '', eager = false, fallback, style }) => {
  const [failed, setFailed] = useState(false);
  const urls = item.sizes;

  if (failed || !urls) {
    return fallback ?? (
      <span className={`flex flex-col items-center justify-center gap-2 bg-soft p-3 text-center text-small text-muted ${className}`}>
        <LuImageOff aria-hidden="true" className="size-6" />
        This photo is no longer available
      </span>
    );
  }
  return (
    <img
      src={urls.md}
      srcSet={`${urls.sm} 160w, ${urls.md} 640w, ${urls.lg} 1280w`}
      sizes={sizes}
      width={item.width}
      height={item.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
};

export default Photo;
