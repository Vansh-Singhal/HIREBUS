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
    <div className="wrap page">
      <PageHead title="About NextStop">
        <p className="max-w-[56ch]">
          A job site for students and recruiters that shows more than a list of openings. It’s a personal project, built
          with MongoDB, Express, React and Node.js.
        </p>
      </PageHead>
      {SECTIONS.map(({ title, points }) => (
        <section key={title} className="arrives grid gap-x-14 gap-y-4 border-t border-line py-10 md:grid-cols-[1fr_1.4fr]">
          <h2 className="text-heading">{title}</h2>
          <ul className="needs">
            {points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </section>
      ))}
      <div className="mt-6 flex flex-wrap gap-2">
        <Button to="/jobs">See jobs</Button>
        {ready && !user && <Button variant="soft" to="/signup">Create an account</Button>}
      </div>
    </div>
  );
};

export default About;
