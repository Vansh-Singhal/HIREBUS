import { useState } from 'react';
import { JOB_TYPES } from '../../utils/constants.js';
import { initials } from '../../utils/format.js';

const COLOURS = Object.values(JOB_TYPES);
const SIZES = {
  sm: { box: 'size-9 text-small', px: 36 },
  md: { box: 'size-14 text-heading', px: 56 },
  lg: { box: 'size-24 text-title sm:size-32', px: 128 },
};

// The same name always gets the same colour.
const colourFor = (name) => COLOURS[[...name].reduce((sum, letter) => sum + letter.codePointAt(0), 0) % COLOURS.length];

// A person's photo or a company's logo. Without one, the initials sit in a station ring.
const Avatar = ({ name = '', sizes, size = 'md', shape = 'person', className = '' }) => {
  const [failedUrl, setFailedUrl] = useState(null);
  const { box, px } = SIZES[size];
  const radius = shape === 'company' ? 'rounded-control' : 'rounded-full';

  if (sizes && failedUrl !== sizes.sm) {
    return (
      <img
        src={sizes.sm}
        srcSet={`${sizes.sm} 160w, ${sizes.md} 640w`}
        sizes={`${px}px`}
        width={px}
        height={px}
        alt=""
        loading="lazy"
        onError={() => setFailedUrl(sizes.sm)}
        className={`${box} ${radius} shrink-0 bg-white object-cover ring-1 ring-hairline ${className}`}
      />
    );
  }
  const { bg, color } = colourFor(name);
  return (
    <span
      aria-hidden="true"
      // Drawn by CSS, because the name is always next to it as text or a label.
      data-initials={initials(name)}
      style={{ boxShadow: `0 0 0 2px var(--surface) inset`, borderColor: color }}
      className={`${box} ${radius} ${bg} grid before:content-[attr(data-initials)] shrink-0 place-items-center border-2 leading-none font-extrabold text-on-line select-none ${className}`}
    />
  );
};

export default Avatar;
