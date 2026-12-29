import { useState } from 'react';
import { LuMapPin, LuSearch } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { JOB_TYPES } from '../../../utils/constants.js';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';
import RouteMap from './RouteMap.jsx';

const typeLink = (type) => `/jobs?jobType=${encodeURIComponent(type)}`;

const SearchBox = ({ label, icon: Icon, ...props }) => (
  <label className="relative flex items-center">
    <span className="sr-only">{label}</span>
    <Icon aria-hidden="true" className="pointer-events-none absolute left-3.5 size-5 text-muted" />
    <input
      type="text"
      placeholder={label}
      maxLength={100}
      autoComplete="off"
      enterKeyHint="search"
      className="h-14 w-full rounded-control border-2 border-sign-ink bg-surface pr-3 pl-11 text-ink placeholder:text-muted"
      {...props}
    />
  </label>
);

const Hero = ({ jobTypes }) => {
  const [active, setActive] = useState(null);
  const navigate = useNavigate();
  const counts = new Map((jobTypes ?? []).map(({ type, count }) => [type, count]));

  const search = (event) => {
    event.preventDefault();
    const filled = [...new FormData(event.currentTarget)].map(([name, value]) => [name, value.trim()]).filter(([, value]) => value);
    navigate(`/jobs?${new URLSearchParams(filled)}`, { viewTransition: true });
  };

  return (
    <section className="on-sign overflow-hidden bg-sign text-sign-ink">
      <div className="wrap grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:py-16">
        <div className="relative">
          <h1 className="text-display font-black tracking-[-0.035em]">Where to next?</h1>
          <p className="mt-5 max-w-lg text-lead font-medium">
            Search jobs, look inside the companies, and follow each application from sent to decided.
          </p>
          <form role="search" onSubmit={search} className="mt-7 grid max-w-2xl gap-2.5 sm:grid-cols-[1.4fr_1fr_auto]">
            <SearchBox label="Role, skill or company" name="keyword" icon={LuSearch} />
            <SearchBox label="City" name="location" icon={LuMapPin} />
            <Button type="submit" variant="solid" size="lg" data-magnetic className="h-14 bg-sign-ink! text-sign!">Search</Button>
          </form>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Job types">
            {Object.entries(JOB_TYPES).map(([type, { bg }]) => (
              <li key={type}>
                <Link
                  to={typeLink(type)}
                  onPointerEnter={() => setActive(type)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(type)}
                  onBlur={() => setActive(null)}
                  className={`${bg} inline-flex min-h-10 items-center gap-2 rounded-[0.25rem] px-3 text-small font-bold text-on-line hover:underline hover:underline-offset-4`}
                >
                  {type}
                  {counts.has(type) && <span className="tabular-nums"><span className="sr-only">, jobs: </span>{counts.get(type)}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="max-lg:hidden">
          <RouteMap active={active} onActive={setActive} onOpen={(type) => navigate(typeLink(type), { viewTransition: true })} />
        </div>
      </div>
    </section>
  );
};

export default Hero;
