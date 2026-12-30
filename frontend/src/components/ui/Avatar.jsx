import { useState } from 'react';
import { initials } from '../../utils/format.js';

const WIDTHS = { mini: 22, sm: 46, md: 88, lg: 112, xl: 270 };

// A person's photo or a company's logo, or their initials.
const Avatar = ({ name = '', sizes, size = 'md', shape = 'person', tinted = false, className = '' }) => {
  const [failedUrl, setFailedUrl] = useState(null);
  const hasPhoto = sizes && failedUrl !== sizes.sm;
  return (
    <span
      aria-hidden={hasPhoto ? undefined : true}
      // Drawn by CSS, because the name is always next to it as text or a label.
      data-initials={hasPhoto ? undefined : initials(name)}
      className={`avatar ${shape} ${size} ${tinted ? 'tinted' : ''} ${className}`}
    >
      {hasPhoto && (
        <img
          src={sizes.sm}
          srcSet={`${sizes.sm} 160w, ${sizes.md} 640w`}
          sizes={`${WIDTHS[size]}px`}
          alt=""
          loading="lazy"
          onError={() => setFailedUrl(sizes.sm)}
        />
      )}
    </span>
  );
};

export default Avatar;
