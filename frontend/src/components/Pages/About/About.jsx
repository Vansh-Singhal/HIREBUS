import PageHead from '../../ui/PageHead.jsx';
import Button from '../../ui/Button.jsx';
import useUser from '../../../hooks/useUser.js';

const SECTIONS = [
  {
    title: 'If you’re looking for work',
    points: [
      'Search by role, skill, company or city, and filter by job type and date.',
      'See photos and videos of a workplace before you apply.',
      'Keep a resume and up to six portfolio pieces on your profile. They go with every application.',
      'Follow each application: when it was sent, when it was first opened, and what was decided.',
    ],
  },
  {
    title: 'If you’re hiring',
    points: [
      'Create a page for each company, with a gallery of photos and a short video.',
      'Post, edit and remove jobs.',
      'Review each applicant’s resume, portfolio and contact details on one screen, and decide there.',
    ],
  },
  {
    title: 'Who can see your details',
    points: [
      'Your phone number, email, resume and portfolio are shown only to you and to recruiters whose jobs you applied to.',
      'New resumes are stored privately. Links to open them stop working after a few minutes.',
      'Job pages show how many people applied, never who.',
    ],
  },
];

const About = () => {
  const { user, ready } = useUser();
  return (
    <div className="wrap">
      <PageHead title="About NextStop">
        A job site for students and recruiters that shows more than a list of openings. It’s a personal project, built
        with MongoDB, Express, React and Node.js.
      </PageHead>
      <div className="relative ml-2 max-w-3xl border-l-8 border-ink pl-8 sm:pl-12">
        {SECTIONS.map(({ title, points }) => (
          <section key={title} className="relative pb-12 last:pb-2">
            <span aria-hidden="true" className="stop absolute -left-[3.125rem] size-7 border-[6px] sm:-left-[4.125rem]" />
            <h2 className="text-heading">{title}</h2>
            <ul className="mt-3 grid gap-2.5">
              {points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button variant="primary" to="/jobs">See jobs</Button>
        {ready && !user && <Button to="/signup">Create an account</Button>}
      </div>
    </div>
  );
};

export default About;
