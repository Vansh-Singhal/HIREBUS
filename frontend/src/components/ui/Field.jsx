import { useId, useState } from 'react';

export const FieldError = ({ id, children }) => (children ? <p id={id} className="problem">{children}</p> : null);

// A label inside a soft box, with an optional hint and an error underneath. `children` is a
// function that receives the props linking them together. `inside` is a small button in the box.
export const Field = ({ label, hint, error, optional, inside, className = '', children }) => {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${className}`}>
      <div className="box">
        <label htmlFor={id}>{label}{optional && ' (optional)'}</label>
        {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
        {inside}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
    </div>
  );
};

const split = ({ label, hint, error, optional, className, inside, ...control }) => [
  { label, hint, error, optional, className, inside }, control,
];

export const TextField = (props) => {
  const [field, control] = split(props);
  return <Field {...field}>{(aria) => <input type="text" {...aria} {...control} />}</Field>;
};

export const TextArea = (props) => {
  const [field, control] = split(props);
  return <Field {...field}>{(aria) => <textarea rows={5} {...aria} {...control} />}</Field>;
};

export const PasswordField = (props) => {
  const [visible, setVisible] = useState(false);
  const toggle = (
    <button type="button" className="inside" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
      {visible ? 'Hide' : 'Show'}
    </button>
  );
  return <TextField {...props} type={visible ? 'text' : 'password'} inside={toggle} />;
};
