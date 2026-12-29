import Link from './Link.jsx';

const BASE = 'inline-flex items-center justify-center gap-2 rounded-control text-center font-bold leading-tight transition-colors '
  + 'disabled:opacity-60 aria-disabled:opacity-60 [&_svg]:size-[1.15em] [&_svg]:shrink-0';

const VARIANTS = {
  primary: 'bg-signal text-on-signal hover:bg-signal-strong',
  solid: 'bg-ink text-ground hover:bg-ink/85',
  outline: 'border-2 border-edge bg-surface text-ink hover:border-ink',
  quiet: 'text-ink hover:bg-sunken',
  danger: 'bg-bad-fill text-white hover:bg-bad-fill/88',
  panel: 'border-2 border-panel-line text-panel-ink hover:border-panel-ink',
};

const SIZES = {
  sm: 'min-h-9 px-3 py-1.5 text-small',
  md: 'min-h-11 px-4 py-2 text-body',
  lg: 'min-h-13 px-6 py-3 text-lead',
};

// Renders a link when `to` or `href` is given. `busy` blocks a second click but keeps focus.
const Button = ({ variant = 'outline', size = 'md', busy = false, icon: Icon, className = '', children, ...props }) => {
  const classes = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {Icon && <Icon aria-hidden="true" />}
      {children}
    </>
  );
  if (props.to) return <Link className={classes} {...props}>{content}</Link>;
  if (props.href) return <a className={classes} {...props}>{content}</a>;
  return (
    <button
      type="button"
      className={classes}
      {...props}
      aria-disabled={busy || undefined}
      onClick={busy ? (event) => event.preventDefault() : props.onClick}
    >
      {content}
    </button>
  );
};

export const IconButton = ({ label, icon: Icon, className = '', ...props }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={`inline-grid size-11 shrink-0 place-items-center rounded-control transition-colors hover:bg-sunken disabled:opacity-40 disabled:hover:bg-transparent ${className}`}
    {...props}
  >
    <Icon aria-hidden="true" className="size-5" />
  </button>
);

export default Button;
