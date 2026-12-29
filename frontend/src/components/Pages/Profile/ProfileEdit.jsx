import useForm from '../../../hooks/useForm.js';
import useUser from '../../../hooks/useUser.js';
import { useUpdateProfileMutation } from '../../../redux/userApi.js';
import toast from '../../../utils/toast.js';
import Button from '../../ui/Button.jsx';
import { TextArea, TextField } from '../../ui/Field.jsx';
import Notice from '../../ui/Notice.jsx';
import PageHead from '../../ui/PageHead.jsx';
import PhotoEditor from './PhotoEditor.jsx';
import PortfolioEditor from './PortfolioEditor.jsx';
import ResumeEditor from './ResumeEditor.jsx';

const Section = ({ title, children }) => (
  <section className="border-t-2 border-hairline py-8 first:border-0 first:pt-0">
    <h2 className="mb-5 text-heading">{title}</h2>
    {children}
  </section>
);

const DetailsForm = ({ user, isStudent }) => {
  const [update] = useUpdateProfileMutation();
  const { errors, busy, formProps } = useForm(async ({ skills, ...values }) => {
    await update({
      ...values,
      ...(isStudent && { skills: skills.split(',').map((skill) => skill.trim()).filter(Boolean) }),
    }).unwrap();
    toast.success('Profile saved');
  });

  return (
    <form {...formProps} className="grid gap-5">
      <Notice tone="error">{errors.form}</Notice>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" name="fullname" autoComplete="name" required maxLength={80} defaultValue={user.fullname} error={errors.fullname} />
        <TextField label="Phone number" name="contact" type="tel" autoComplete="tel" required defaultValue={user.contact} error={errors.contact} />
      </div>
      <TextField label="Email" name="email" type="email" autoComplete="email" required defaultValue={user.email} error={errors.email} hint="You sign in with this address." />
      {isStudent && (
        <>
          <TextArea label="About you" name="bio" optional maxLength={1000} defaultValue={user.profile.bio} error={errors.bio} />
          <TextField label="Skills" name="skills" optional autoComplete="off" defaultValue={user.profile.skills.join(', ')} error={errors.skills} hint="Separate skills with commas, up to 30." />
        </>
      )}
      <Button type="submit" variant="primary" busy={busy} className="justify-self-start">{busy ? 'Saving…' : 'Save details'}</Button>
    </form>
  );
};

const ProfileEdit = () => {
  const { user, isStudent } = useUser();
  return (
    <div className="wrap max-w-3xl">
      <PageHead title="Edit profile" back={{ to: '/profile', label: 'Profile' }} />
      <Section title="Photo"><PhotoEditor /></Section>
      <Section title="Details"><DetailsForm user={user} isStudent={isStudent} /></Section>
      {isStudent && (
        <>
          <Section title="Resume"><ResumeEditor /></Section>
          <Section title="Portfolio"><PortfolioEditor /></Section>
        </>
      )}
    </div>
  );
};

export default ProfileEdit;
