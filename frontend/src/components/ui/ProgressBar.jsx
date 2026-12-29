// Fills like a bus crossing a line. `value` runs from 0 to 1.
const ProgressBar = ({ value, label }) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(value * 100)}
    className="h-1.5 overflow-hidden rounded-full bg-line"
  >
    <div className="h-full origin-left rounded-full bg-accent transition-transform" style={{ transform: `scaleX(${value})` }} />
  </div>
);

export default ProgressBar;
