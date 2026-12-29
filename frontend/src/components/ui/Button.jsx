import Link from './Link.jsx';

// The looks are in styles/parts.css. Renders a link when `to` or `href` is given.
// `busy` blocks a second click but keeps focus.
const Button = ({ variant = 'primary', size = '', busy = false, icon: Icon, className = '', children, ...props }) => {
  const classes = ['btn', variant !== 'primary' && variant, size, className].filter(Boolean).join(' ');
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
  <button type="button" aria-label={label} title={label} className={`icon-btn ${className}`} {...props}>
    <Icon aria-hidden="true" />
  </button>
);

export default Button;
