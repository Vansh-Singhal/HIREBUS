import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight, LuCheck, LuUndo2, LuX } from 'react-icons/lu';
import { useParams, useSearchParams } from 'react-router-dom';
import useMedia from '../../../hooks/useMedia.js';
import { isGone } from '../../../redux/api.js';
import { useGetApplicantsQuery, useMarkViewedMutation, useSetStatusMutation } from '../../../redux/applicationApi.js';
import { STATUS } from '../../../utils/constants.js';
import { plural, timeAgo } from '../../../utils/format.js';
import { animate } from '../../../utils/motion.js';
import toast from '../../../utils/toast.js';
import CandidateDetails, { ContactLinks } from '../../shared/CandidateDetails.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import RouteProgress from '../../ui/RouteProgress.jsx';
import Slider from '../../ui/Slider.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'To decide' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Not selected' },
];
const nameOf = ({ applicant }) => applicant?.fullname ?? 'Account deleted';
const stateOf = ({ status, viewedAt }) => (status !== 'pending' ? STATUS[status] : viewedAt ? 'Viewed' : 'New');

const ApplicantRow = ({ application, href, isSelected }) => {
  const state = stateOf(application);
  return (
    <li>
      <Link to={href} viewTransition={false} preventScrollReset aria-current={isSelected ? 'true' : undefined} className="person-row">
        <Avatar name={application.applicant?.fullname} sizes={application.applicant?.profile.photo} size="sm" tinted={state === 'New'} />
        <span className="min-w-0">
          <span className="name truncate">{nameOf(application)}</span>
          <span className="block text-small text-muted">Applied {timeAgo(application.createdAt).toLowerCase()}</span>
        </span>
        <span className={`text-small font-medium ${state === 'New' ? 'text-accent' : 'text-muted'}`}>{state}</span>
      </Link>
    </li>
  );
};

const Decision = ({ application, jobId, next }) => {
  const [setStatus, { isLoading }] = useSetStatusMutation();
  const { status, applicant } = application;
  const bar = useRef(null);
  const last = useRef(status);

  // The buttons change with the decision, so the keyboard moves on to the new ones.
  useLayoutEffect(() => {
    if (last.current === status) return;
    last.current = status;
    animate(bar.current, [{ transform: 'scale(0.94)' }, { transform: 'scale(1.03)', offset: 0.5 }, { transform: 'none' }], { duration: 420 });
    if (bar.current.contains(document.activeElement) || document.activeElement === document.body) {
      bar.current.querySelector('button').focus({ preventScroll: true });
    }
  }, [status]);

  const decide = async (choice, message) => {
    try {
      await setStatus({ id: application._id, jobId, status: choice }).unwrap();
      toast.success(message);
    } catch (error) {
      toast.error(error.message);
    }
  };
  const name = applicant.fullname;

  return (
    <div ref={bar} className="decision glass" role="group" aria-label="Decision">
      {status === 'pending' ? (
        <>
          <Button key="accept" icon={LuCheck} busy={isLoading} onClick={() => decide('accepted', `${name} is accepted`)}>Accept</Button>
          <Button key="reject" variant="soft" icon={LuX} busy={isLoading} onClick={() => decide('rejected', `${name} is marked as not selected`)}>Not selected</Button>
        </>
      ) : (
        <>
          <span className="px-4 font-semibold whitespace-nowrap">{STATUS[status]}</span>
          <Button key="undo" variant="soft" icon={LuUndo2} busy={isLoading} onClick={() => decide('pending', `${name} is undecided again`)}>Undo decision</Button>
        </>
      )}
      {next && (
        <Link to={next.href} viewTransition={false} preventScrollReset className="icon-btn" aria-label={`Next applicant, ${next.name}`} title="Next applicant">
          <LuArrowRight aria-hidden="true" />
        </Link>
      )}
    </div>
  );
};

const Review = ({ application, jobId, backTo, next }) => {
  const { _id: id, applicant, viewedAt } = application;
  const [markViewed] = useMarkViewedMutation();

  useEffect(() => {
    if (!viewedAt) markViewed({ id, jobId });
  }, [id, jobId, viewedAt, markViewed]);

  return (
    <article aria-label={nameOf(application)} className="min-w-0">
      <Link to={backTo} viewTransition={false} preventScrollReset className="group mb-3 hidden min-h-11 items-center gap-2 text-small text-muted max-[56.25rem]:inline-flex">
        <LuArrowLeft aria-hidden="true" className="size-5" /> All applicants
      </Link>
      {applicant ? (
        <>
          <header className="rise mb-9 flex flex-wrap items-center gap-x-7 gap-y-5">
            <Avatar name={applicant.fullname} sizes={applicant.profile.photo} size="lg" />
            <div className="min-w-0 grow basis-64">
              <h2>{applicant.fullname}</h2>
              <div className="mt-3"><ContactLinks person={applicant} /></div>
            </div>
          </header>
          <RouteProgress application={application} className="max-w-2xl" />
          <div className="rise" style={{ '--i': 1 }}><CandidateDetails person={applicant} headingLevel="h3" emptyText="Not added." /></div>
          <Decision application={application} jobId={jobId} next={next} />
        </>
      ) : <EmptyState title="This account was deleted">Their profile and resume are gone.</EmptyState>}
    </article>
  );
};

const Applicants = () => {
  const { job: jobId } = useParams();
  const [params] = useSearchParams();
  const isWide = useMedia('(width > 56.25rem)');
  const { currentData, error, refetch } = useGetApplicantsQuery(jobId);
  const data = isGone(error) ? undefined : currentData;
  const filter = params.get('status') ?? '';

  const all = data?.applications ?? [];
  const shown = filter ? all.filter(({ status }) => status === filter) : all;

  // Beside the list there is always somebody: at first, whoever is waiting for a decision.
  const [first, setFirst] = useState(null);
  if (all.length && first?.jobId !== jobId) {
    setFirst({ jobId, id: (all.find(({ status, applicant }) => status === 'pending' && applicant) ?? all[0])._id });
  }
  const selectedId = params.get('applicant') ?? (isWide ? first?.id : null);
  const selected = all.find(({ _id }) => _id === selectedId);

  const linkTo = (changes) => {
    const query = new URLSearchParams(Object.entries({ status: filter, ...changes }).filter(([, value]) => value));
    return `/admin/job/applications/${jobId}?${query}`;
  };
  const following = selected && all.length > 1 ? all[(all.indexOf(selected) + 1) % all.length] : null;

  return (
    <div className="wrap page">
      <PageHead title={data ? data.job.title : 'Applicants'} transitionName="title" back={{ to: '/admin/jobs', label: 'Your jobs' }}>
        {data && `${plural(all.length, 'applicant')} for ${plural(data.job.position, 'opening')} at ${data.job.company?.name ?? 'your company'}`}
      </PageHead>
      <LoadError data={data} error={error} onRetry={refetch} action={<Button variant="soft" to="/admin/jobs">Your jobs</Button>} />
      {!data && !error && <LoadingRows count={4} className="h-16" label="Loading applicants" />}
      {data && all.length === 0 && (
        <EmptyState title="Nobody has applied yet" action={<Button to={`/job/${jobId}`}>See the job page</Button>}>
          Applicants show up here as soon as they apply.
        </EmptyState>
      )}
      {all.length > 0 && (
        <div className="review">
          <section aria-label="Applicants" className={`people ${selected ? 'max-[56.25rem]:hidden' : ''}`}>
            <nav aria-label="Filter" className="tabs mb-3">
              <Slider on={filter + all.map(({ status }) => status)} />
              {FILTERS.map(({ value, label }) => (
                <Link
                  key={label}
                  to={linkTo({ status: value, applicant: params.get('applicant') })}
                  viewTransition={false}
                  preventScrollReset
                  aria-current={filter === value ? 'true' : undefined}
                >
                  {label} <span className="tabular-nums">{value ? all.filter(({ status }) => status === value).length : all.length}</span>
                </Link>
              ))}
            </nav>
            {shown.length > 0 ? (
              <ul>
                {shown.map((application) => (
                  <ApplicantRow
                    key={application._id}
                    application={application}
                    href={linkTo({ applicant: application._id })}
                    isSelected={application === selected}
                  />
                ))}
              </ul>
            ) : <p className="px-3.5 py-6 text-muted">Nobody here.</p>}
          </section>
          {selected && (
            <Review
              key={selected._id}
              application={selected}
              jobId={jobId}
              backTo={linkTo({})}
              next={following && { name: nameOf(following), href: linkTo({ applicant: following._id }) }}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default Applicants;
