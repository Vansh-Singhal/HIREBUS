import { LuArrowRight, LuSearch } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { city, jobPreview, timeAgo } from '../../../utils/format.js';
import BusStop from '../../shared/BusStop.jsx';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';

const TITLE = 'Where to next?';
// Each letter arrives a moment after the one before it.
const LETTERS = [...TITLE].map((letter, index) => ({ letter, index }));
const WORDS = LETTERS.reduce((words, item) => {
  if (item.letter === ' ') words.push([]);
  else words.at(-1).push(item);
  return words;
}, [[]]);

const Ticker = ({ jobs }) => {
  const items = (hidden) => jobs.map((job) => (
    <li key={`${job._id}${hidden}`} aria-hidden={hidden || undefined} className={hidden ? 'motion-reduce:hidden' : ''}>
      <Link to={`/job/${job._id}`} state={{ preview: jobPreview(job) }} tabIndex={hidden ? -1 : undefined}>
        <b>{job.title}</b>{city(job.location)}, {timeAgo(job.createdAt).toLowerCase()}
      </Link>
    </li>
  ));
  // Twice, so that the end runs into the start.
  return <nav aria-label="Newest jobs" className="ticker"><ul>{items(false)}{items(true)}</ul></nav>;
};

const Hero = ({ jobs }) => {
  const navigate = useNavigate();

  const search = (event) => {
    event.preventDefault();
    const keyword = new FormData(event.currentTarget).get('keyword').trim();
    navigate(keyword ? `/jobs?${new URLSearchParams({ keyword })}` : '/jobs', { viewTransition: true });
  };

  return (
    <>
      <section className="hero">
        <BusStop />
        <div className="wrap">
          <h1>
            <span className="sr-only">{TITLE}</span>
            <span aria-hidden="true" className="letters">
              {WORDS.map((word, position) => (
                <span key={position}>
                  {word.map(({ letter, index }) => <i key={index} style={{ '--i': index }}>{letter}</i>)}
                </span>
              )).flatMap((word, position) => (position ? [' ', word] : [word]))}
            </span>
          </h1>
          <div className="below">
            <p className="rise max-w-[25.5rem] text-lead" style={{ '--i': 9 }}>
              Find a job, look inside the company, and follow your application to a decision.
            </p>
            <form role="search" onSubmit={search} className="search glass rise" style={{ '--i': 11 }}>
              <LuSearch aria-hidden="true" />
              <input
                name="keyword"
                type="text"
                aria-label="Role, skill, company or city"
                placeholder="Role, skill, company or city"
                maxLength={100}
                autoComplete="off"
                enterKeyHint="search"
              />
              <Button type="submit" aria-label="Search" data-magnetic><span>Search</span><LuArrowRight aria-hidden="true" className="go" /></Button>
            </form>
          </div>
        </div>
      </section>
      {jobs?.length > 0 && <Ticker jobs={jobs} />}
    </>
  );
};

export default Hero;
