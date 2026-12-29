import { useCallback, useRef, useState } from 'react';
import { LuChevronRight, LuUsers } from 'react-icons/lu';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import usePageTitle from '../../../hooks/usePageTitle.js';
import useUser from '../../../hooks/useUser.js';
import { isGone } from '../../../redux/api.js';
import { useGetJobQuery } from '../../../redux/jobApi.js';
import { lineFor } from '../../../utils/constants.js';
import { formatDate, timeAgo } from '../../../utils/format.js';
import Gallery from '../../media/Gallery.jsx';
import SaveButton from '../../shared/SaveButton.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import LineBadge from '../../ui/LineBadge.jsx';
import Link from '../../ui/Link.jsx';
import RouteProgress from '../../ui/RouteProgress.jsx';
import { ErrorState, LoadError, Skeleton } from '../../ui/States.jsx';
import ApplyDialog from './ApplyDialog.jsx';

const Fact = ({ label, children }) => (
  <div className="py-3">
    <dt className="text-small text-muted">{label}</dt>
    <dd className="font-bold break-words">{children}</dd>
  </div>
);

const Actions = ({ job }) => {
  const { user, isRecruiter } = useUser();
  const [applying, setApplying] = useState(false);
  // The Apply button goes away after applying, so the keyboard moves on to what replaced it.
  const hasApplied = useRef(false);
  const focusAfterApplying = useCallback((heading) => {
    if (hasApplied.current) heading?.focus();
  }, []);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (job.isOwner) {
    return (
      <div className="grid gap-3">
        <Button variant="primary" size="lg" to={`/admin/job/applications/${job._id}`} icon={LuUsers}>Review applicants</Button>
        <Button to={`/admin/job/${job._id}/edit`}>Edit job</Button>
      </div>
    );
  }
  if (isRecruiter) return <p className="text-small text-muted">You’re signed in as a recruiter. Only students can apply.</p>;
  if (job.myApplication) {
    return (
      <div>
        <h2 ref={focusAfterApplying} tabIndex={-1} className="mb-4 text-lead outline-none">Your application</h2>
        <RouteProgress application={job.myApplication} />
        <Link to="/applications" className="text-link mt-4 inline-block text-small font-bold">All your applications</Link>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      <Button
        variant="primary"
        size="lg"
        data-magnetic
        onClick={() => (user ? setApplying(true) : navigate('/login', { viewTransition: true, state: { from: pathname } }))}
      >
        {user ? 'Apply' : 'Sign in to apply'}
      </Button>
      <SaveButton job={job} withLabel />
      <ApplyDialog open={applying} onClose={() => setApplying(false)} onApplied={() => { hasApplied.current = true; }} job={job} />
    </div>
  );
};

const JobPage = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const { currentData: loadedJob, error, refetch } = useGetJobQuery(id);
  const currentData = isGone(error) ? undefined : loadedJob;
  // Until the job arrives, show what the list already knew.
  const job = currentData ?? state?.preview;
  usePageTitle(isGone(error) ? 'Job not found' : job?.title ?? 'Job');

  if (error && !currentData) {
    return (
      <div className="wrap pt-12">
        <ErrorState
          headingLevel="h1"
          error={error}
          onRetry={refetch}
          title={error.status === 404 ? 'This job is no longer listed' : undefined}
          action={<Button variant="primary" to="/jobs">See all jobs</Button>}
        />
      </div>
    );
  }
  if (!job) {
    return (
      <div role="status" className="wrap grid gap-4 pt-12">
        <span className="sr-only">Loading job</span>
        <Skeleton className="h-16 max-w-2xl" />
        <Skeleton className="h-6 max-w-sm" />
        <Skeleton className="mt-6 h-72" />
      </div>
    );
  }

  const { company } = job;
  const loaded = Boolean(currentData);
  const { bg, color } = lineFor(job.jobType);

  return (
    <article>
      <header className="border-b-2 border-hairline bg-surface">
        <div className="wrap relative py-8 pl-12 sm:py-12 sm:pl-16">
          <span aria-hidden="true" className={`${bg} absolute inset-y-0 left-3 w-2 sm:left-5`} style={{ viewTransitionName: 'job-line' }} />
          <span aria-hidden="true" style={{ '--stop': color }} className="stop absolute top-10 left-1 size-6 border-[5px] sm:top-14 sm:left-3" />
          <LineBadge type={job.jobType} />
          <h1 className="mt-3 w-fit text-title break-words" style={{ viewTransitionName: 'job-title' }}>{job.title}</h1>
          {company && (
            <Link to={`/company/${company._id}`} className="group mt-5 inline-flex max-w-full items-center gap-3">
              <Avatar name={company.name} sizes={company.logo} size="sm" shape="company" />
              <span className="text-link min-w-0 truncate text-lead font-bold">{company.name}</span>
              <LuChevronRight aria-hidden="true" className="size-5 shrink-0" />
            </Link>
          )}
        </div>
      </header>

      {error && <div className="wrap pt-6"><LoadError data={job} error={error} onRetry={refetch} /></div>}
      <div className="wrap grid gap-10 pt-8 lg:grid-cols-[1fr_20rem] lg:gap-14 lg:pt-12">
        <aside className="lg:order-2">
          <div className="rounded-panel border-2 border-hairline bg-surface p-5 lg:sticky lg:top-24">
            {loaded ? <Actions job={job} /> : <Skeleton className="h-13" />}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 border-t-2 border-hairline pt-2 lg:grid-cols-1 lg:divide-y-2 lg:divide-ground">
              <Fact label="Salary">{job.salary}</Fact>
              <Fact label="Location">{job.location}</Fact>
              <Fact label="Experience">{job.experience}</Fact>
              <Fact label="Openings">{job.position}</Fact>
              <Fact label="Posted"><span title={formatDate(job.createdAt)}>{timeAgo(job.createdAt)}</span></Fact>
              {loaded && <Fact label="Applicants so far">{job.applicants}</Fact>}
            </dl>
          </div>
        </aside>

        <div className="min-w-0">
          {loaded ? (
            <>
              <h2 className="text-heading">About the job</h2>
              <p className="mt-3 max-w-[68ch] break-words whitespace-pre-line">{job.description}</p>
              {job.requirements.length > 0 && (
                <>
                  <h2 className="mt-10 text-heading">What you’ll need</h2>
                  <ul className="mt-3 grid max-w-[68ch] gap-2">
                    {job.requirements.map((requirement, index) => (
                      <li key={index} className="flex gap-3">
                        <span aria-hidden="true" style={{ borderColor: color }} className="mt-2 size-3 shrink-0 rounded-full border-[3px]" />
                        <span className="min-w-0 wrap-anywhere">{requirement}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {company && (
                <section className="mt-14">
                  <h2 className="text-heading">Inside {company.name}</h2>
                  <p className="mt-3 mb-6 max-w-[68ch] text-muted">{company.description}</p>
                  <Gallery items={job.gallery} name={company.name} />
                  <Button className="mt-6" to={`/company/${company._id}`}>
                    More about {company.name}
                  </Button>
                </section>
              )}
            </>
          ) : (
            <div role="status" className="grid gap-3">
              <span className="sr-only">Loading job</span>
              <Skeleton className="h-8 max-w-56" />
              <Skeleton className="h-40" />
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default JobPage;
