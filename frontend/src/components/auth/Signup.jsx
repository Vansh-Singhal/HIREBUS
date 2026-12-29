import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useForm from '../../hooks/useForm.js';
import useReturnTo from '../../hooks/useReturnTo.js';
import useUser from '../../hooks/useUser.js';
import { useRegisterMutation } from '../../redux/userApi.js';
import { compressImage, IMAGE_ACCEPT } from '../../utils/files.js';
import toast from '../../utils/toast.js';
import Redirect from '../shared/Redirect.jsx';
import Button from '../ui/Button.jsx';
import { FieldError, PasswordField, TextField } from '../ui/Field.jsx';
import FileButton from '../ui/FileButton.jsx';
import Link from '../ui/Link.jsx';
import Notice from '../ui/Notice.jsx';
import AuthPage from './AuthPage.jsx';

const ROLES = [
  { value: 'student', title: 'I’m looking for work', text: 'Search, save and apply to jobs' },
  { value: 'recruiter', title: 'I’m hiring', text: 'Post jobs and review applicants' },
];

const PhotoPicker = ({ photo, onChange }) => {
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const pick = async (file) => {
    try {
      const small = await compressImage(file);
      setPreview(URL.createObjectURL(small));
      setError('');
      onChange(small);
    } catch (failure) {
      setError(failure.message);
    }
  };

  return (
    <div>
      <p className="mb-1.5 font-bold">Photo <span className="font-normal text-muted">(optional)</span></p>
      <div className="flex items-center gap-4">
        {photo && <img src={preview} alt="Your photo" className="size-14 rounded-full object-cover" />}
        <FileButton accept={IMAGE_ACCEPT} label={photo ? 'Change photo' : 'Choose photo'} inputLabel="Photo" onPick={pick} />
        {photo && <Button variant="quiet" onClick={() => onChange(null)}>Remove</Button>}
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
};

const Signup = () => {
  const { user } = useUser();
  const { from, pathFor } = useReturnTo();
  const [params] = useSearchParams();
  const [register] = useRegisterMutation();
  const [photo, setPhoto] = useState(null);
  const { errors, busy, formProps } = useForm(async (values) => {
    const { message } = await register({ ...values, file: photo ?? undefined }).unwrap();
    toast.success(message);
  });

  if (user) return <Redirect to={pathFor(user)} />;

  return (
    <AuthPage title="Create an account" lead="One account for searching or for hiring. It’s free.">
      <form {...formProps} className="grid gap-5">
        <Notice tone="error">{errors.form}</Notice>
        <fieldset>
          <legend className="mb-2 font-bold">What brings you here?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map(({ value, title, text }) => (
              <label key={value} className="flex gap-3 rounded-control border-2 border-edge bg-surface p-4 transition-colors hover:border-ink has-checked:border-ink has-checked:bg-signal has-checked:text-on-signal">
                <input
                  type="radio"
                  name="role"
                  value={value}
                  required
                  defaultChecked={value === (params.get('role') === 'recruiter' ? 'recruiter' : 'student')}
                  className="mt-1 size-5 shrink-0 accent-on-signal"
                />
                <span>
                  <span className="block leading-snug font-bold">{title}</span>
                  <span className="block text-small">{text}</span>
                </span>
              </label>
            ))}
          </div>
          <FieldError>{errors.role}</FieldError>
        </fieldset>
        <TextField label="Full name" name="fullname" autoComplete="name" maxLength={80} required error={errors.fullname} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
        <TextField label="Phone number" name="contact" type="tel" autoComplete="tel" required error={errors.contact} hint="Only recruiters you apply to can see it." />
        <PasswordField label="Password" name="password" autoComplete="new-password" minLength={8} required error={errors.password} hint="At least 8 characters." />
        <PhotoPicker photo={photo} onChange={setPhoto} />
        <Button type="submit" variant="primary" size="lg" data-magnetic busy={busy}>{busy ? 'Creating account…' : 'Create account'}</Button>
      </form>
      <p className="mt-6">
        Already have an account? <Link to="/login" state={{ from }} className="text-link font-bold">Sign in</Link>
      </p>
    </AuthPage>
  );
};

export default Signup;
