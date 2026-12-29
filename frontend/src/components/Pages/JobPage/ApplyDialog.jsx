import { useState } from 'react';
import { LuCheck, LuMinus } from 'react-icons/lu';
import { useApplyMutation } from '../../../redux/applicationApi.js';
import { plural } from '../../../utils/format.js';
import toast from '../../../utils/toast.js';
import useUser from '../../../hooks/useUser.js';
import Button from '../../ui/Button.jsx';
import Dialog from '../../ui/Dialog.jsx';
import Notice from '../../ui/Notice.jsx';

const Item = ({ ready, children }) => {
  const Icon = ready ? LuCheck : LuMinus;
  return (
    <li className={`flex items-start gap-3 py-2 ${ready ? '' : 'text-muted'}`}>
      <Icon aria-hidden="true" className={`mt-1 size-5 shrink-0 ${ready ? 'text-good' : ''}`} />
      <span>{children}</span>
    </li>
  );
};

// Shows exactly what the recruiter will see before anything is sent.
const ApplyDialog = ({ open, onClose, onApplied, job }) => {
  const { user } = useUser();
  const [apply, { isLoading }] = useApplyMutation();
  const [problem, setProblem] = useState('');
  if (!user) return null;
  const { resume, portfolio, skills } = user.profile;

  const close = () => {
    setProblem('');
    onClose();
  };
  const send = async () => {
    setProblem('');
    try {
      await apply(job._id).unwrap();
      toast.success('Application sent');
      onApplied();
      close();
    } catch (error) {
      // They applied in another tab, or the job is gone. The page behind this shows which.
      if (error.status === 409 || error.status === 404) {
        toast.error(error.message);
        if (error.status === 409) onApplied();
        close();
      } else setProblem(error.message);
    }
  };

  return (
    <Dialog open={open} onClose={close} locked={isLoading} title={`Apply to ${job.title}`}>
      <p className="text-muted">{job.company?.name ?? 'The recruiter'} will see your profile:</p>
      <ul className="mt-3 divide-y-2 divide-ground">
        <Item ready>{user.fullname}, {user.email}, {user.contact}</Item>
        <Item ready={skills.length > 0}>{skills.length ? plural(skills.length, 'skill') : 'No skills listed'}</Item>
        <Item ready={Boolean(resume)}>{resume ? <>Resume: {resume.name}</> : 'No resume'}</Item>
        <Item ready={portfolio.length > 0}>{portfolio.length ? plural(portfolio.length, 'portfolio item') : 'No portfolio items'}</Item>
      </ul>
      <p className="mt-3 text-small text-muted">Changes to your profile also show in applications you’ve already sent.</p>
      <Notice tone="error" className="mt-4">{problem}</Notice>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button to="/profile/edit">Edit profile</Button>
        <Button variant="primary" busy={isLoading} onClick={send}>{isLoading ? 'Sending…' : 'Send application'}</Button>
      </div>
    </Dialog>
  );
};

export default ApplyDialog;
