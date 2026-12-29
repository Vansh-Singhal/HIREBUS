import { useEffect } from 'react';
import { LuCheck, LuChevronLeft, LuChevronRight, LuUndo2, LuX } from 'react-icons/lu';
import { useParams, useSearchParams } from 'react-router-dom';
import { isGone } from '../../../redux/api.js';
import { useGetApplicantsQuery, useMarkViewedMutation, useSetStatusMutation } from '../../../redux/applicationApi.js';
import { plural, timeAgo } from '../../../utils/format.js';
import toast from '../../../utils/toast.js';
import ResumePreview from '../../media/ResumePreview.jsx';
import CandidateDetails, { ContactLinks } from '../../shared/CandidateDetails.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import RouteProgress from '../../ui/RouteProgress.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'To decide' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Not selected' },
];
const STATUS = {
  accepted: { label: 'Accepted', tone: 'text-good' },
  rejected: { label: 'Not selected', tone: 'text-bad' },
};

const ApplicantRow = ({ application, href, selected }) => {
  const { applicant, status, viewedAt, createdAt } = application;
  const state = STATUS[status] ?? (viewedAt ? { label: 'Viewed', tone: 'text-muted' } : { label: 'New', tone: 'text-ink' });
  return (
    <li>
      <Link
        to={href}
        viewTransition={false}
        preventScrollReset
        aria-current={selected ? 'true' : undefined}
        className="flex items-center gap-3 border-l-8 border-transparent py-3 pr-3 pl-3 transition-colors hover:bg-sunken aria-[current=true]:border-signal aria-[current=true]:bg-sunken"
      >
        <Avatar name={applicant?.fullname} sizes={applicant?.profile.photo} size="sm" />
        <span className="min-w-0 grow">
          <span className="block truncate leading-snug font-bold">{applicant?.fullname ?? 'Account deleted'}</span>
          <span className="block text-tiny text-muted">Applied {timeAgo(createdAt).toLowerCase()}</span>
        </span>
        <span className={`shrink-0 text-tiny font-bold ${state.tone}`}>
          {state.label === 'New' && <span aria-hidden="true" className="mr-1.5 inline-block size-2.5 rounded-full bg-signal ring-2 ring-ink" />}
          {state.label}
        </span>
      </Link>
    </li>
  );
};

const Decision = ({ application, jobId }) => {
  const [setStatus, { isLoading }] = useSetStatusMutation();
  const { status, applicant } = application;

  const decide = async (next, message) => {
    try {
      await setStatus({ id: application._id, jobId, status: next }).unwrap();
      toast.success(message);
    } catch (error) {
      toast.error(error.message);
    }
  };
  const name = applicant.fullname;

  if (status !== 'pending') {
    return <Button icon={LuUndo2} busy={isLoading} onClick={() => decide('pending', `${name} is undecided again`)}>Undo decision</Button>;
  }
  return (
    <>
      <Button variant="primary" icon={LuCheck} busy={isLoading} onClick={() => decide('accepted', `${name} is accepted`)}>Accept</Button>
      <Button icon={LuX} busy={isLoading} onClick={() => decide('rejected', `${name} is marked as not selected`)}>Not selected</Button>
    </>
  );
};

const Review = ({ application, jobId, backTo }) => {
  const { _id: id, applicant, viewedAt } = application;
  const [markViewed] = useMarkViewedMutation();

  useEffect(() => {
    if (!viewedAt) markViewed({ id, jobId });
  }, [id, jobId, viewedAt, markViewed]);

  return (
    <article aria-label={applicant?.fullname ?? 'Account deleted'} className="min-w-0">
      <Link to={backTo} viewTransition={false} preventScrollReset className="mb-4 -ml-1 inline-flex items-center gap-1 py-1 text-small font-bold text-muted hover:text-ink lg:hidden">
        <LuChevronLeft aria-hidden="true" className="size-4" /> All applicants
      </Link>
      {applicant ? (
        <>
          <div className="rounded-panel border-2 border-hairline bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
              <Avatar name={applicant.fullname} sizes={applicant.profile.photo} />
              <div className="min-w-0 grow basis-56">
                <h2 className="text-heading break-words">{applicant.fullname}</h2>
                <ContactLinks person={applicant} />
              </div>
            </div>
            <RouteProgress application={application} className="mt-6 max-w-md" />
            <div className="mt-6 flex flex-wrap gap-3"><Decision application={application} jobId={jobId} /></div>
          </div>
          <div className="mt-8">
            <CandidateDetails
              person={applicant}
              headingLevel="h3"
              emptyText="Not added."
              resume={<ResumePreview key={applicant._id} userId={applicant._id} name={applicant.fullname} />}
            />
          </div>
        </>
      ) : <EmptyState title="This account was deleted">Their profile and resume are gone.</EmptyState>}
    </article>
  );
};

const Applicants = () => {
  const { job: jobId } = useParams();
  const [params] = useSearchParams();
  const { currentData, error, refetch } = useGetApplicantsQuery(jobId);
  const data = isGone(error) ? undefined : currentData;
  const filter = params.get('status') ?? '';
  const selectedId = params.get('applicant');

  const all = data?.applications ?? [];
  const shown = filter ? all.filter(({ status }) => status === filter) : all;
  const selected = all.find(({ _id }) => _id === selectedId);

  const linkTo = (changes) => {
    const next = { status: filter, ...changes };
    const query = new URLSearchParams(Object.entries(next).filter(([, value]) => value));
    return `/admin/job/applications/${jobId}?${query}`;
  };

  return (
    <div className="wrap">
      <PageHead title={data ? data.job.title : 'Applicants'} back={{ to: '/admin/jobs', label: 'Your jobs' }}>
        {data && `${plural(all.length, 'applicant')} for ${plural(data.job.position, 'opening')} at ${data.job.company?.name ?? 'your company'}`}
      </PageHead>
      <LoadError data={data} error={error} onRetry={refetch} action={<Button to="/admin/jobs">Your jobs</Button>} />
      {!data && !error && <LoadingRows count={4} className="h-16" label="Loading applicants" />}
      {data && all.length === 0 && (
        <EmptyState title="Nobody has applied yet" action={<Button to={`/job/${jobId}`}>See the job page</Button>}>
          Applicants show up here as soon as they apply.
        </EmptyState>
      )}
      {all.length > 0 && (
        <div className="grid gap-8 lg:grid-cols-[21rem_1fr] lg:gap-10">
          <section aria-label="Applicants" className={`min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto ${selected ? 'max-lg:hidden' : ''}`}>
            <ul aria-label="Filter" className="mb-3 flex flex-wrap gap-1.5">
              {FILTERS.map(({ value, label }) => {
                const count = value ? all.filter(({ status }) => status === value).length : all.length;
                return (
                  <li key={label}>
                    <Link
                      to={linkTo({ status: value, applicant: selectedId })}
                      viewTransition={false}
                      preventScrollReset
                      aria-current={filter === value ? 'true' : undefined}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 border-hairline px-3 text-small font-semibold hover:border-ink aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-ground"
                    >
                      {label} <span className="tabular-nums">{count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {shown.length > 0 ? (
              <ul className="divide-y-2 divide-ground overflow-hidden rounded-panel border-2 border-hairline bg-surface">
                {shown.map((application) => (
                  <ApplicantRow
                    key={application._id}
                    application={application}
                    href={linkTo({ applicant: application._id })}
                    selected={application._id === selectedId}
                  />
                ))}
              </ul>
            ) : <p className="py-6 text-muted">Nobody here.</p>}
          </section>
          {selected
            ? <Review key={selected._id} application={selected} jobId={jobId} backTo={linkTo({})} />
            : (
              <div className="grid place-items-center rounded-panel border-2 border-dashed border-hairline p-10 text-center max-lg:hidden">
                <p className="flex items-center gap-2 text-muted"><LuChevronRight aria-hidden="true" className="size-5 rotate-180" /> Choose someone to see their profile</p>
              </div>
            )}
        </div>
      )}
    </div>
  );
};

export default Applicants;
