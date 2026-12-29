import { useRef, useState } from 'react';
import useForm from '../../../hooks/useForm.js';
import usePageTitle from '../../../hooks/usePageTitle.js';
import useUser from '../../../hooks/useUser.js';
import { useMeQuery, useUpdateProfileMutation } from '../../../redux/userApi.js';
import toast from '../../../utils/toast.js';
import Button from '../../ui/Button.jsx';
import { TextArea, TextField } from '../../ui/Field.jsx';
import Notice from '../../ui/Notice.jsx';
import { BackLink } from '../../ui/PageHead.jsx';
import { ErrorState, LoadingRows } from '../../ui/States.jsx';
import PhotoEditor from './PhotoEditor.jsx';
import PortfolioEditor from './PortfolioEditor.jsx';
import ResumeEditor from './ResumeEditor.jsx';
import SkillsEditor from './SkillsEditor.jsx';

const Section = ({ title, children }) => (
  <section className="edit-section">
    <h2>{title}</h2>
    <div className="min-w-0">{children}</div>
  </section>
);

// Forms send line breaks as \r\n, but the page itself uses \n.
const plain = (text) => String(text ?? '').replaceAll('\r\n', '\n');
const fieldsOf = ({ fullname, contact, email, profile: { bio } }) => ({
  fullname, contact: plain(contact), email, bio: plain(bio),
});

const DetailsForm = ({ user, isStudent }) => {
  const [update] = useUpdateProfileMutation();
  // What the form was filled with. Only what differs is sent, so newer changes from
  // another device stay.
  const [filled, setFilled] = useState(() => fieldsOf(user));
  // Fields from a failed save, which may have been stored all the same.
  const unsure = useRef(new Set());
  const { errors, busy, formProps } = useForm(async (values, form) => {
    const changed = Object.entries(values).filter(([name, value]) => plain(value) !== filled[name] || unsure.current.has(name));
    if (changed.length) {
      for (const [name] of changed) unsure.current.add(name);
      const saved = fieldsOf(await update(Object.fromEntries(changed)).unwrap());
      // Shows what is stored now, except where somebody kept typing.
      for (const [name, value] of Object.entries(values)) {
        const control = form.elements[name];
        if (control.value === plain(value)) control.value = saved[name];
      }
      setFilled(saved);
      unsure.current.clear();
    }
    toast.success('Profile saved');
  });

  return (
    <form {...formProps} className="grid gap-3">
      <Notice tone="error">{errors.form}</Notice>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Full name" name="fullname" autoComplete="name" required maxLength={80} defaultValue={filled.fullname} error={errors.fullname} />
        <TextField label="Phone number" name="contact" type="tel" autoComplete="tel" required defaultValue={filled.contact} error={errors.contact} />
      </div>
      <TextField label="Email" name="email" type="email" autoComplete="email" required defaultValue={filled.email} error={errors.email} hint="You sign in with this address." />
      {isStudent && <TextArea label="About you" name="bio" optional maxLength={1000} defaultValue={filled.bio} error={errors.bio} />}
      <Button type="submit" busy={busy} className="mt-2 justify-self-start">{busy ? 'Saving…' : 'Save details'}</Button>
    </form>
  );
};

const ProfileEdit = () => {
  const { user, isStudent } = useUser();
  const [openedAt] = useState(Date.now);
  // The profile may have changed on another device since this visit began.
  const { fulfilledTimeStamp, error, refetch } = useMeQuery(undefined, { refetchOnMountOrArgChange: true });
  usePageTitle('Edit profile');
  const isFresh = fulfilledTimeStamp >= openedAt;

  return (
    <div className="wrap page">
      <BackLink to="/profile">Profile</BackLink>
      <PhotoEditor />
      {!isFresh && <div className="mt-14">{error ? <ErrorState error={error} onRetry={refetch} /> : <LoadingRows count={4} className="h-16" />}</div>}
      {isFresh && <Section title="Details"><DetailsForm user={user} isStudent={isStudent} /></Section>}
      {isFresh && isStudent && (
        <>
          <Section title="Skills"><SkillsEditor /></Section>
          <Section title="Resume"><ResumeEditor /></Section>
          <Section title="Portfolio"><PortfolioEditor /></Section>
        </>
      )}
    </div>
  );
};

export default ProfileEdit;
