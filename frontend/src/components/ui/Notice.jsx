// A message inside a page or form. Errors take focus, see useForm.
const Notice = ({ tone = 'info', className = '', children }) => (children ? (
  <div
    role={tone === 'error' ? 'alert' : undefined}
    tabIndex={tone === 'error' ? -1 : undefined}
    className={`rounded-3xl bg-soft px-5 py-3.5 font-medium ${tone === 'error' ? 'text-bad' : ''} ${className}`}
  >
    {children}
  </div>
) : null);

export default Notice;
