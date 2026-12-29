import { useEffect, useRef, useState } from 'react';

// The browser's own checks, with its messages in the reader's language.
const browserErrors = (form) => {
  const errors = {};
  for (const control of form.elements) {
    if (control.name && control.willValidate && !control.validity.valid) errors[control.name] ??= control.validationMessage;
  }
  return errors;
};

// Runs `onSubmit(values, form)` and shows what goes wrong. Errors thrown by the API carry
// `fields`; anything else goes in `errors.form`.
const useForm = (onSubmit) => {
  const ref = useRef(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  // Take the person to the first problem.
  useEffect(() => {
    if (Object.keys(errors).length) ref.current?.querySelector('[aria-invalid="true"], [role="alert"]')?.focus();
  }, [errors]);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const found = browserErrors(form);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    try {
      await onSubmit(values, form);
      setErrors({});
    } catch (error) {
      const known = Object.keys(error.fields ?? {}).some((name) => ref.current?.elements[name]);
      setErrors(known ? error.fields : { form: error.message });
    } finally {
      setBusy(false);
    }
  };

  const clearError = ({ target }) => {
    if (errors[target.name]) setErrors(({ [target.name]: fixed, ...rest }) => rest);
  };

  return { errors, busy, formProps: { ref, noValidate: true, onSubmit: submit, onInput: clearError } };
};

export default useForm;
