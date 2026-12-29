import { LuMail, LuPhone } from 'react-icons/lu';
import Portfolio from '../media/Portfolio.jsx';

export const ContactLinks = ({ person }) => (
  <ul className="flex flex-wrap gap-x-5 gap-y-1">
    <li className="min-w-0">
      <a href={`mailto:${person.email}`} className="text-link inline-flex max-w-full items-center gap-2 py-1 font-semibold">
        <LuMail aria-hidden="true" className="size-5 shrink-0" /><span className="truncate">{person.email}</span>
      </a>
    </li>
    {person.contact && (
      <li>
        <a href={`tel:${person.contact.replace(/[^\d+]/g, '')}`} className="text-link inline-flex items-center gap-2 py-1 font-semibold">
          <LuPhone aria-hidden="true" className="size-5 shrink-0" />{person.contact}
        </a>
      </li>
    )}
  </ul>
);

// Bio, skills, resume and portfolio. A student sees the same thing on their profile that
// recruiters see when reviewing them. `resume` is the resume area for that screen.
const CandidateDetails = ({ person, resume, emptyText, headingLevel: Heading = 'h2' }) => {
  const { bio, skills, portfolio } = person.profile;
  const none = <p className="mt-2 text-muted">{emptyText}</p>;
  return (
    <div className="grid gap-10">
      <section>
        <Heading className="text-heading">About</Heading>
        {bio ? <p className="mt-2 max-w-[68ch] break-words whitespace-pre-line">{bio}</p> : none}
      </section>
      <section>
        <Heading className="text-heading">Skills</Heading>
        {skills.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {skills.map((skill, index) => <li key={index} className="wrap-anywhere rounded-[0.25rem] border-2 border-edge bg-surface px-2.5 py-1 text-small font-semibold">{skill}</li>)}
          </ul>
        ) : none}
      </section>
      <section>
        <Heading className="mb-3 text-heading">Resume</Heading>
        {person.profile.resume ? resume : <p className="-mt-1 text-muted">{emptyText}</p>}
      </section>
      <section>
        <Heading className="mb-4 text-heading">Portfolio</Heading>
        {portfolio.length ? <Portfolio items={portfolio} name={person.fullname} /> : <p className="-mt-2 text-muted">{emptyText}</p>}
      </section>
    </div>
  );
};

export default CandidateDetails;
