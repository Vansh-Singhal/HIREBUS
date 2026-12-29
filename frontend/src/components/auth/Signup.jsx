import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useBoarding from '../../hooks/useBoarding.js';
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
import Slider from '../ui/Slider.jsx';
import AuthPage from './AuthPage.jsx';

const ROLES = [
  { value: 'student', title: 'I’m looking for work' },
  { value: 'recruiter', title: 'I’m hiring' },
];

// What the bus stop says: your name on the bus, or your first job on the board.
const wordsFor = (role, name) => (role === 'student'
  ? { side: name || 'Your name here', plate: 'Boarding' }
  : { heading: 'Your board', row: { title: 'Your first job', place: name ? `Posted by ${name}` : 'Your city', salary: 'Your salary' }, plate: 'Hiring' });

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
      <div className="flex flex-wrap items-center gap-3 py-2">
        {photo && <img src={preview} alt="Your photo" className="h-13.5 w-22 rounded-full object-cover" />}
        <FileButton accept={IMAGE_ACCEPT} label={photo ? 'Change photo' : 'Add a photo'} inputLabel="Photo" onPick={pick} />
        {photo ? <Button variant="plain" onClick={() => onChange(null)}>Remove</Button> : <span className="text-small text-muted">Optional</span>}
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
  const [role, setRole] = useState(params.get('role') === 'recruiter' ? 'recruiter' : 'student');
  const [name, setName] = useState('');
  const words = useMemo(() => wordsFor(role, name.trim()), [role, name]);
  const { isBoarding, board } = useBoarding(async (values) => {
    const { message } = await register({ ...values, file: photo ?? undefined }).unwrap();
    toast.success(message);
  });
  const { errors, busy, formProps } = useForm(board);

  if (user && !isBoarding) return <Redirect to={pathFor(user)} />;

  return (
    <AuthPage
      title="Get on the route"
      pageTitle="Create an account"
      lead="One free account, for searching or for hiring."
      view={role === 'student' ? 'door' : 'board'}
      words={words}
    >
      <form {...formProps} className="grid gap-3">
        <Notice tone="error">{errors.form}</Notice>
        <fieldset>
          <legend className="sr-only">What brings you here?</legend>
          <div className="halves">
            <Slider on={role} />
            {ROLES.map(({ value, title }) => (
              <label key={value}>
                <input type="radio" name="role" value={value} required checked={value === role} onChange={() => setRole(value)} />
                <span>{title}</span>
              </label>
            ))}
          </div>
          <FieldError>{errors.role}</FieldError>
        </fieldset>
        <TextField label="Full name" name="fullname" autoComplete="name" maxLength={80} required value={name} onChange={({ target }) => setName(target.value)} error={errors.fullname} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Phone number" name="contact" type="tel" autoComplete="tel" required error={errors.contact} hint="Only recruiters you apply to can see it." />
          <PasswordField label="Password" name="password" autoComplete="new-password" minLength={8} required error={errors.password} hint="At least 8 characters." />
        </div>
        <PhotoPicker photo={photo} onChange={setPhoto} />
        <Button type="submit" size="lg" data-magnetic busy={busy}>{busy ? 'Creating account…' : 'Create account'}</Button>
      </form>
      <p className="mt-7 text-muted">
        Already have an account? <Link to="/login" state={{ from }} className="text-link inline-block py-2 text-ink">Sign in</Link>
      </p>
    </AuthPage>
  );
};

export default Signup;
