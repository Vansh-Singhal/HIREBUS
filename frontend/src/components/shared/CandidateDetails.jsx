import { LuMail, LuPhone } from 'react-icons/lu';
import Portfolio from '../media/Portfolio.jsx';
import Resume from '../media/Resume.jsx';

export const ContactLinks = ({ person }) => (
  <ul className="flex flex-wrap gap-x-6 text-muted">
    <li className="min-w-0">
      <a href={`mailto:${person.email}`} className="inline-flex max-w-full items-center gap-2 py-1.5 transition-colors hover:text-ink">
        <LuMail aria-hidden="true" className="size-5 shrink-0" /><span className="truncate">{person.email}</span>
      </a>
    </li>
    {person.contact && (
      <li>
        <a href={`tel:${person.contact.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 py-1.5 transition-colors hover:text-ink">
          <LuPhone aria-hidden="true" className="size-5 shrink-0" />{person.contact}
        </a>
      </li>
    )}
  </ul>
);

const LONG = 180;

// Bio, skills, resume and portfolio. A student sees the same thing on their profile that
// recruiters see when reviewing them.
const CandidateDetails = ({ person, emptyText, headingLevel: Heading = 'h2' }) => {
  const { bio, skills, resume, portfolio } = person.profile;
  const none = <p className="max-w-[40ch] text-lead text-muted">{emptyText}</p>;
  return (
    <div className="about-person">
      <section>
        <Heading className="label">About</Heading>
        {bio ? <p className={`statement ${bio.length > LONG ? 'is-long' : ''}`}>{bio}</p> : none}
      </section>
      <section>
        <Heading className="label">Skills</Heading>
        {skills.length ? <ul className="skill-line">{skills.map((skill, index) => <li key={index}><span className="min-w-0">{skill}</span></li>)}</ul> : none}
      </section>
      <section className="min-w-0">
        <Heading className="label">Resume</Heading>
        {resume ? <Resume key={person._id + resume.name} userId={person._id} name={person.fullname} /> : none}
      </section>
      <section className="min-w-0">
        <Heading className="label">Portfolio</Heading>
        {portfolio.length ? <Portfolio items={portfolio} name={person.fullname} /> : none}
      </section>
    </div>
  );
};

export default CandidateDetails;
