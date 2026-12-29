import { useId, useState } from 'react';
import { LuEye, LuEyeOff } from 'react-icons/lu';

const CONTROL = 'block w-full rounded-control border-2 border-edge bg-surface px-3 text-ink transition-colors '
  + 'placeholder:text-muted hover:border-ink aria-invalid:border-bad';

export const FieldError = ({ id, children }) => (children
  ? <p id={id} className="mt-1.5 text-small font-semibold text-bad">{children}</p>
  : null);

// A label, an optional hint and an error around one control. `children` is a function
// that receives the props linking them together.
export const Field = ({ label, hint, error, optional, hideLabel, className = '', children }) => {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1.5 block font-bold'}>
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-small text-muted">{hint}</p>}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
};

const split = ({ label, hint, error, optional, hideLabel, className, ...control }) => [
  { label, hint, error, optional, hideLabel, className }, control,
];

export const TextField = (props) => {
  const [field, control] = split(props);
  return (
    <Field {...field}>
      {(aria) => <input type="text" {...aria} {...control} className={`${CONTROL} min-h-12`} />}
    </Field>
  );
};

export const TextArea = (props) => {
  const [field, control] = split(props);
  return (
    <Field {...field}>
      {(aria) => <textarea rows={5} {...aria} {...control} className={`${CONTROL} py-2.5`} />}
    </Field>
  );
};

export const SelectField = ({ children, ...props }) => {
  const [field, control] = split(props);
  return (
    <Field {...field}>
      {(aria) => <select {...aria} {...control} className={`${CONTROL} min-h-12`}>{children}</select>}
    </Field>
  );
};

export const PasswordField = (props) => {
  const [field, control] = split(props);
  const [visible, setVisible] = useState(false);
  const Icon = visible ? LuEyeOff : LuEye;
  return (
    <Field {...field}>
      {(aria) => (
        <div className="relative">
          <input type={visible ? 'text' : 'password'} {...aria} {...control} className={`${CONTROL} min-h-12 pr-12`} />
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0.5 right-0.5 grid w-11 place-items-center rounded-control text-muted hover:text-ink"
          >
            <Icon aria-hidden="true" className="size-5" />
          </button>
        </div>
      )}
    </Field>
  );
};
