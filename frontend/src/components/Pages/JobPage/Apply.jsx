import { useEffect, useRef, useState } from 'react';
import { LuCheck, LuMinus } from 'react-icons/lu';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApplyMutation } from '../../../redux/applicationApi.js';
import useUser from '../../../hooks/useUser.js';
import { plural } from '../../../utils/format.js';
import { animate, scrollBehavior } from '../../../utils/motion.js';
import toast from '../../../utils/toast.js';
import SaveButton from '../../shared/SaveButton.jsx';
import Link from '../../ui/Link.jsx';
import Notice from '../../ui/Notice.jsx';

const Item = ({ ready, children }) => {
  const Icon = ready ? LuCheck : LuMinus;
  return (
    <li className={`flex items-start gap-3 py-1.5 ${ready ? '' : 'text-muted'}`}>
      <Icon aria-hidden="true" className={`mt-1 size-5 shrink-0 ${ready ? 'text-accent' : ''}`} />
      <span className="min-w-0">{children}</span>
    </li>
  );
};

// First the button unfolds what the recruiter will see. The second press sends it.
const Apply = ({ job, onApplied }) => {
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [problem, setProblem] = useState('');
  const [apply, { isLoading }] = useApplyMutation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const button = useRef(null);
  const label = !user ? 'Sign in to apply' : !isOpen ? 'Apply' : isLoading ? 'Sending…' : 'Send application';

  useEffect(() => {
    animate(button.current.firstChild, [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 });
  }, [label]);

  // The list grows above the button, so keep the button on the screen.
  useEffect(() => {
    if (!isOpen) return undefined;
    const timer = setTimeout(() => button.current.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() }), 380);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const send = async () => {
    setProblem('');
    try {
      await apply(job._id).unwrap();
      toast.success('Application sent');
      onApplied();
    } catch (error) {
      // They applied in another tab, or the job is gone. The page then shows which.
      if (error.status === 409 || error.status === 404) {
        toast.error(error.message);
        if (error.status === 409) onApplied();
      } else setProblem(error.message);
    }
  };

  const press = (event) => {
    if (!user) navigate('/login', { viewTransition: true, state: { from: pathname } });
    else if (!isOpen) setIsOpen(true);
    // The second half of a double click only opened the list.
    else if (!isLoading && event.detail < 2) send();
  };

  const { resume, portfolio, skills } = user?.profile ?? {};
  return (
    <div
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen || isLoading) return;
        setIsOpen(false);
        button.current.focus();
      }}
    >
      {user && (
        <div className={`unfold ${isOpen ? 'is-open' : ''}`}>
          <div id="what-is-sent" role="region" aria-label="What you’re sending">
            <div className="pb-5">
              <p className="mb-1 font-semibold">{job.company?.isDemo ? 'The demo recruiter' : job.company?.name ?? 'The recruiter'} will see</p>
              <ul>
                <Item ready>{user.fullname}, {user.email}, {user.contact}</Item>
                <Item ready={skills.length > 0}>{skills.length ? plural(skills.length, 'skill') : 'No skills yet'}</Item>
                <Item ready={Boolean(resume)}>{resume ? `Resume: ${resume.name}` : 'No resume yet'}</Item>
                <Item ready={portfolio.length > 0}>{portfolio.length ? plural(portfolio.length, 'portfolio piece') : 'No portfolio yet'}</Item>
              </ul>
              <p className="mt-2 text-small text-muted">
                Later changes to your profile show here too. <Link to="/profile/edit" className="text-link text-ink">Edit profile</Link>
              </p>
              <Notice tone="error" className="mt-4">{problem}</Notice>
            </div>
          </div>
        </div>
      )}
      <div className="flex items-center gap-2">
        <button
          ref={button}
          type="button"
          className="apply"
          aria-expanded={user ? isOpen : undefined}
          aria-controls={user ? 'what-is-sent' : undefined}
          aria-disabled={isLoading || undefined}
          onClick={press}
        >
          <span className="inline-block">{label}</span>
        </button>
        <SaveButton job={job} />
      </div>
    </div>
  );
};

export default Apply;
