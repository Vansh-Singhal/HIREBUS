import { useEffect } from 'react';
import { LuArrowRight, LuPlus } from 'react-icons/lu';
import useUser from '../../../hooks/useUser.js';
import { useGetCompaniesQuery } from '../../../redux/companyApi.js';
import { useGetJobsQuery } from '../../../redux/jobApi.js';
import { APP_NAME, JOB_TYPES } from '../../../utils/constants.js';
import BusStop from '../../shared/BusStop.jsx';
import CompanyStrip from '../../shared/CompanyStrip.jsx';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';
import Hero from './Hero.jsx';
import Journey from './Journey.jsx';
import JustPosted from './JustPosted.jsx';
import { ProfilePile, ReviewDesk } from './Sample.jsx';

const QUESTIONS = [
  ['Can I look around without an account?', 'Yes. Every job and company is open to everyone. You only need an account to save a job or apply.'],
  ['Who can see my resume?', 'You, and the recruiters for jobs you’ve applied to. Nobody else can open it.'],
  ['What does a recruiter get when I apply?', 'Your profile, your resume and your portfolio. You see the list before you send it.'],
  ['How do I hear about a decision?', 'It appears on your Applications page as soon as the recruiter decides.'],
];

const Profile = () => (
  <section className="band tone-flip">
    <div className="wrap pair">
      <div className="arrives">
        <h2 className="text-section">One profile. Every application.</h2>
        <p className="mt-6 max-w-[36ch] text-lead text-muted">
          Add your resume and your best work once. When you apply, you see exactly what you’re sending before it goes.
        </p>
      </div>
      <ProfilePile />
    </div>
  </section>
);

const Kinds = ({ jobTypes = [] }) => {
  const counts = new Map(jobTypes.map(({ type, count }) => [type, count]));
  return (
    <section className="band pb-0!">
      <div className="wrap band-head arrives">
        <h2 className="text-section">Pick your line</h2>
        <p className="text-lead text-muted">Five ways to work.</p>
      </div>
      <ul className="kinds">
        {JOB_TYPES.map((type) => (
          <li key={type}>
            <Link to={`/jobs?jobType=${encodeURIComponent(type)}`}>
              <span className="name">{type}</span>
              {counts.has(type) && <span className="count"><span className="sr-only">, </span>{counts.get(type)} open</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

const Hiring = ({ isRecruiter }) => (
  <section className="band tone-deep mt-[clamp(4rem,9vw,8rem)]">
    <div className="wrap pair">
      <div className="arrives">
        <h2 className="text-section">Hiring? Review people, not paperwork.</h2>
        <p className="mt-6 max-w-[38ch] text-lead text-muted">
          Resume, portfolio and contact details open side by side. Decide in one click, and the applicant sees it straight away.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          {isRecruiter
            ? <Button to="/admin/jobs">Your jobs <LuArrowRight aria-hidden="true" className="go" /></Button>
            : <Button to="/signup?role=recruiter">Create a hiring account <LuArrowRight aria-hidden="true" className="go" /></Button>}
        </div>
      </div>
      <ReviewDesk />
    </div>
  </section>
);

const Questions = () => (
  <section className="band">
    <div className="wrap questions">
      <h2 className="arrives text-section">Good to know</h2>
      <div>
        {QUESTIONS.map(([question, answer], index) => (
          <details key={question} name="questions" open={index === 0}>
            <summary>{question}<LuPlus aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

const Home = () => {
  const { isStudent, isRecruiter } = useUser();
  const jobs = useGetJobsQuery({ limit: 10 });
  const { data: companies } = useGetCompaniesQuery({ withPhotos: true, limit: 6 });

  useEffect(() => {
    document.title = `${APP_NAME} | Find your next job`;
  }, []);

  return (
    <>
      <Hero jobs={jobs.data?.jobs} />
      <JustPosted jobs={jobs.data?.jobs} total={jobs.data?.total} error={jobs.error} onRetry={jobs.refetch} />
      <Journey />
      {companies?.companies.length > 0 && (
        <section className="band">
          <div className="wrap band-head arrives">
            <h2 className="max-w-[11em] text-section">Look inside before you apply</h2>
            <Button variant="soft" to="/browse">All companies <LuArrowRight aria-hidden="true" className="go" /></Button>
          </div>
          <CompanyStrip companies={companies.companies} />
        </section>
      )}
      <Profile />
      <Kinds jobTypes={jobs.data?.jobTypes} />
      {!isStudent && <Hiring isRecruiter={isRecruiter} />}
      <Questions />
      <section className="last-stop">
        <BusStop view="end" />
        <div className="wrap">
          <h2>Your stop is coming up</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            <Button to="/jobs" data-magnetic>Find a job <LuArrowRight aria-hidden="true" className="go" /></Button>
            <Button variant="glass" to="/browse">Look inside companies</Button>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
