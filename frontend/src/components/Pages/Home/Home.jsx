import { useEffect } from 'react';
import useUser from '../../../hooks/useUser.js';
import { useGetCompaniesQuery } from '../../../redux/companyApi.js';
import { useGetJobsQuery } from '../../../redux/jobApi.js';
import { APP_NAME } from '../../../utils/constants.js';
import Button from '../../ui/Button.jsx';
import CompanyCard from '../../shared/CompanyCard.jsx';
import Departures from './Departures.jsx';
import Hero from './Hero.jsx';

const STEPS = [
  { title: 'Applied', text: 'You see what you’re sharing, then send your profile, resume and portfolio in one go.' },
  { title: 'Viewed', text: 'The date the recruiter first opened it. No more wondering if it got there.' },
  { title: 'Decision', text: 'Accepted or not selected, as soon as the recruiter decides.' },
];

const Tracking = () => (
  <section className="wrap py-16 sm:py-24">
    <h2 className="max-w-2xl text-title">Know where every application stands</h2>
    <ol className="mt-10 grid gap-y-0 sm:grid-cols-3">
      {STEPS.map(({ title, text }, index) => (
        <li key={title} className="relative pb-9 pl-14 sm:pt-16 sm:pr-8 sm:pb-0 sm:pl-0">
          {index < STEPS.length - 1 && (
            <span aria-hidden="true" className="absolute top-4 bottom-[-1rem] left-3.5 w-2 bg-ink sm:top-3.5 sm:right-0 sm:bottom-auto sm:left-4 sm:h-2 sm:w-full" />
          )}
          <span aria-hidden="true" className={`absolute top-0 left-0 size-9 rounded-full border-[7px] border-ink ${index === STEPS.length - 1 ? 'bg-signal' : 'bg-surface'}`} />
          <h3 className="text-heading">{title}</h3>
          <p className="mt-1.5 max-w-xs text-muted">{text}</p>
        </li>
      ))}
    </ol>
  </section>
);

const Home = () => {
  const { user, ready } = useUser();
  const jobs = useGetJobsQuery({ limit: 6 });
  const { data: companies } = useGetCompaniesQuery({ withPhotos: true, limit: 3 });

  useEffect(() => {
    document.title = `${APP_NAME} | Find your next job`;
  }, []);

  return (
    <>
      <Hero jobTypes={jobs.data?.jobTypes} />
      <Departures jobs={jobs.data?.jobs} total={jobs.data?.total} error={jobs.error} onRetry={jobs.refetch} />
      <Tracking />
      {companies?.companies.length > 0 && (
        <section className="wrap mb-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-title">Look inside before you apply</h2>
            <Button to="/browse">All companies</Button>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:max-lg:[&>:nth-child(3)]:hidden">
            {companies.companies.map((company) => <CompanyCard key={company._id} company={company} />)}
          </ul>
        </section>
      )}
      {ready && !user && (
        <section className="wrap">
          <div className="on-sign flex flex-wrap items-center justify-between gap-6 rounded-panel bg-sign p-7 text-sign-ink sm:p-10">
            <div>
              <h2 className="text-title">Hiring?</h2>
              <p className="mt-2 max-w-md text-lead">Add your company, post a job, and review resumes and portfolios in one place.</p>
            </div>
            <Button size="lg" variant="solid" className="bg-sign-ink! text-sign!" to="/signup?role=recruiter">Post a job</Button>
          </div>
        </section>
      )}
    </>
  );
};

export default Home;
