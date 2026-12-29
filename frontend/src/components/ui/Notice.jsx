const TONES = {
  error: 'border-bad',
  info: 'border-signal',
};

// A boxed message inside a page or form. Errors take focus, see useForm.
const Notice = ({ tone = 'info', className = '', children }) => (children ? (
  <div
    role={tone === 'error' ? 'alert' : undefined}
    tabIndex={tone === 'error' ? -1 : undefined}
    className={`rounded-control border-2 bg-surface px-4 py-3 text-small font-semibold ${TONES[tone]} ${className}`}
  >
    {children}
  </div>
) : null);

export default Notice;
