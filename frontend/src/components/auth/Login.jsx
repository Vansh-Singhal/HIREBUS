import useBoarding from '../../hooks/useBoarding.js';
import useForm from '../../hooks/useForm.js';
import useReturnTo from '../../hooks/useReturnTo.js';
import useUser from '../../hooks/useUser.js';
import { useLoginMutation } from '../../redux/userApi.js';
import Redirect from '../shared/Redirect.jsx';
import Button from '../ui/Button.jsx';
import { PasswordField, TextField } from '../ui/Field.jsx';
import Link from '../ui/Link.jsx';
import Notice from '../ui/Notice.jsx';
import AuthPage from './AuthPage.jsx';

const WORDS = { side: 'Welcome aboard', plate: 'Boarding' };

const Login = () => {
  const { user } = useUser();
  const { from, pathFor } = useReturnTo();
  const [login] = useLoginMutation();
  const { isBoarding, board } = useBoarding((values) => login(values).unwrap());
  const { errors, busy, formProps } = useForm(board);

  // Also covers someone who is already signed in.
  if (user && !isBoarding) return <Redirect to={pathFor(user)} />;

  return (
    <AuthPage title="Welcome aboard" pageTitle="Sign in" lead={from ? 'Sign in to continue.' : 'Pick up where you left off.'} view="door" words={WORDS}>
      <form {...formProps} className="grid gap-3">
        <Notice tone="error">{errors.form}</Notice>
        <TextField label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
        <PasswordField label="Password" name="password" autoComplete="current-password" required error={errors.password} />
        <Button type="submit" size="lg" className="mt-2" data-magnetic busy={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      </form>
      <p className="mt-7 text-muted">
        New here? <Link to="/signup" state={{ from }} className="text-link inline-block py-2 text-ink">Create an account</Link>
      </p>
    </AuthPage>
  );
};

export default Login;
