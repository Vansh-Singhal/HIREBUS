import { useCallback, useRef } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { useLocation, useParams } from 'react-router-dom';
import usePageTitle from '../../../hooks/usePageTitle.js';
import useUser from '../../../hooks/useUser.js';
import { isGone } from '../../../redux/api.js';
import { useGetJobQuery } from '../../../redux/jobApi.js';
import { formatDate, timeAgo } from '../../../utils/format.js';
import Gallery from '../../media/Gallery.jsx';
import JobPicture from '../../media/JobPicture.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import DemoNote from '../../shared/DemoNote.jsx';
import Link from '../../ui/Link.jsx';
import { BackLink } from '../../ui/PageHead.jsx';
import RouteProgress from '../../ui/RouteProgress.jsx';
import { ErrorState, LoadError, Skeleton } from '../../ui/States.jsx';
import Apply from './Apply.jsx';

const Fact = ({ label, children }) => <div><dt>{label}</dt><dd>{children}</dd></div>;

const Actions = ({ job }) => {
  const { isRecruiter } = useUser();
  // The Apply button goes away after applying, so the keyboard moves on to what replaced it.
  const hasApplied = useRef(false);
  const focusAfterApplying = useCallback((heading) => {
    if (hasApplied.current) heading?.focus();
  }, []);

  if (job.isOwner) {
    return (
      <div className="flex flex-wrap gap-2">
        <Button className="grow" to={`/admin/job/applications/${job._id}`}>Review applicants</Button>
        <Button variant="soft" to={`/admin/job/${job._id}/edit`}>Edit job</Button>
      </div>
    );
  }
  if (isRecruiter) return <p className="text-small text-muted">You’re signed in to hire. Students can apply here.</p>;
  if (job.myApplication) {
    return (
      <div className="rise">
        <h2 ref={focusAfterApplying} tabIndex={-1} className="mb-5 text-heading outline-none">Your application</h2>
        <RouteProgress application={job.myApplication} />
        <Link to="/applications" className="text-link mt-4 inline-block py-2 text-small">All your applications</Link>
      </div>
    );
  }
  return <Apply job={job} onApplied={() => { hasApplied.current = true; }} />;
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
      <div className="wrap page">
        <ErrorState
          headingLevel="h1"
          error={error}
          onRetry={refetch}
          title={error.status === 404 ? 'This job is no longer listed' : undefined}
          action={<Button to="/jobs">See all jobs</Button>}
        />
      </div>
    );
  }
  if (!job) {
    return (
      <div role="status" className="wrap page grid gap-5">
        <span className="sr-only">Loading job</span>
        <Skeleton className="h-72" />
        <Skeleton className="h-16 max-w-2xl" />
        <Skeleton className="h-6 max-w-sm" />
      </div>
    );
  }

  const { company } = job;
  const loaded = Boolean(currentData);

  return (
    <article className="wrap page">
      <BackLink to="/jobs">All jobs</BackLink>
      {error && <LoadError data={job} error={error} onRetry={refetch} />}
      <div className="job-picture" style={{ viewTransitionName: 'picture' }}>
        <JobPicture job={job} eager sizes="(min-width: 1280px) 1184px, 100vw" />
      </div>

      <div className="job-columns">
        <header className="min-w-0">
          <h1 style={{ viewTransitionName: 'title' }}>{job.title}</h1>
          <div className="mt-5 flex items-center gap-4 text-lead text-muted">
            {company?.logo && <Avatar name={company.name} sizes={company.logo} shape="company" />}
            <p className="min-w-0">
              {company && <><Link to={`/company/${company._id}`} className="text-link text-ink">{company.name}</Link>, </>}
              {job.location}
            </p>
          </div>
        </header>

        <aside className="side rise" style={{ '--i': 2 }}>
          <div className="lg:sticky lg:top-24">
            <dl className="facts mb-7">
              <Fact label="Salary">{job.salary}</Fact>
              <Fact label="Type">{job.jobType}</Fact>
              <Fact label="Experience">{job.experience}</Fact>
              <Fact label="Openings">{job.position}</Fact>
              <Fact label="Posted"><span title={formatDate(job.createdAt)}>{timeAgo(job.createdAt)}</span></Fact>
              {loaded && <Fact label="Applicants">{job.applicants}</Fact>}
            </dl>
            {company?.isDemo && <DemoNote company={company} className="mb-6">This is a demo job. {company.name} didn’t post it and won’t see your application.</DemoNote>}
            {loaded ? <Actions key={job._id} job={job} /> : <Skeleton className="h-14" />}
          </div>
        </aside>

        <div className="body mt-12 min-w-0">
          {loaded ? (
            <>
              <section className="rise" style={{ '--i': 2 }}>
                <h2 className="text-heading">About the job</h2>
                <p className="mt-4 max-w-[64ch] whitespace-pre-line text-muted">{job.description}</p>
              </section>
              {job.requirements.length > 0 && (
                <section className="rise mt-12" style={{ '--i': 3 }}>
                  <h2 className="text-heading">What you’ll need</h2>
                  <ul className="needs mt-3 max-w-[64ch]">
                    {job.requirements.map((requirement, index) => <li key={index}>{requirement}</li>)}
                  </ul>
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

      {loaded && company && (
        <section className="mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div className="min-w-0">
              <h2 className="text-section">Inside {company.name}</h2>
              <p className="mt-4 max-w-[64ch] text-muted">{company.description}</p>
            </div>
            <Button variant="soft" className="max-w-full" to={`/company/${company._id}`}>
              <span className="min-w-0 wrap-anywhere">More about {company.name}</span> <LuArrowRight aria-hidden="true" className="go" />
            </Button>
          </div>
          <Gallery items={job.gallery} name={company.name} />
        </section>
      )}
    </article>
  );
};

export default JobPage;
