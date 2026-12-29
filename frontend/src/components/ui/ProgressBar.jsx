// Fills like a train crossing a line. `value` runs from 0 to 1.
const ProgressBar = ({ value, label }) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(value * 100)}
    className="h-2 overflow-hidden rounded-full bg-sunken"
  >
    <div className="h-full origin-left rounded-full bg-ink transition-transform" style={{ transform: `scaleX(${value})` }} />
  </div>
);

export default ProgressBar;
