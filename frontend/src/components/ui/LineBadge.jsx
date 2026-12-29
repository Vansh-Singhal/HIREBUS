import { lineFor } from '../../utils/constants.js';

// The job type as a route sign: line colour plus its name.
const LineBadge = ({ type, className = '' }) => (
  <span className={`${lineFor(type).bg} inline-block max-w-full truncate rounded-[0.25rem] px-2 py-1 text-tiny leading-tight font-bold whitespace-nowrap text-on-line ${className}`}>
    {type}
  </span>
);

export default LineBadge;
