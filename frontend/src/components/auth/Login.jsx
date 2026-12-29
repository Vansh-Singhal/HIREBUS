import { Navigate } from 'react-router-dom';
import useForm from '../../hooks/useForm.js';
import useReturnTo from '../../hooks/useReturnTo.js';
import useUser from '../../hooks/useUser.js';
import { useLoginMutation } from '../../redux/userApi.js';
import Button from '../ui/Button.jsx';
import { PasswordField, TextField } from '../ui/Field.jsx';
import Link from '../ui/Link.jsx';
import Notice from '../ui/Notice.jsx';
import AuthPage from './AuthPage.jsx';

const Login = () => {
  const { user } = useUser();
  const { from, pathFor } = useReturnTo();
  const [login] = useLoginMutation();
  const { errors, busy, formProps } = useForm((values) => login(values).unwrap());

  // Also covers someone who is already signed in.
  if (user) return <Navigate to={pathFor(user)} replace />;

  return (
    <AuthPage title="Sign in" lead="Pick up where you left off.">
      <form {...formProps} className="grid gap-5">
        <Notice tone="error">{errors.form}</Notice>
        <TextField label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
        <PasswordField label="Password" name="password" autoComplete="current-password" required error={errors.password} />
        <Button type="submit" variant="primary" size="lg" data-magnetic busy={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      </form>
      <p className="mt-6">
        New here? <Link to="/signup" state={{ from }} className="text-link font-bold">Create an account</Link>
      </p>
    </AuthPage>
  );
};

export default Login;
