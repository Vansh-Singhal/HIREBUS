import { useState } from 'react';
import { useViewTransitionState } from 'react-router-dom';
import useDelay from '../../hooks/useDelay.js';
import { plural } from '../../utils/format.js';
import { NoPicture } from '../media/JobPicture.jsx';
import Photo from '../media/Photo.jsx';
import Avatar from '../ui/Avatar.jsx';
import Link from '../ui/Link.jsx';

const PAUSE = 70;

const Company = ({ company, isOpen, onOpen }) => {
  const to = `/company/${company._id}`;
  const isLeaving = useViewTransitionState(to);
  return (
    <li
      className={isOpen ? 'is-open' : ''}
      style={{ viewTransitionName: isLeaving ? 'picture' : undefined }}
      onPointerEnter={({ pointerType }) => pointerType !== 'touch' && onOpen(PAUSE)}
      onPointerLeave={() => onOpen(null)}
    >
      <Link
        to={to}
        onFocus={({ target }) => target.matches(':focus-visible') && onOpen(0)}
        onClick={(event) => {
          // The first touch opens the strip, and the second one follows the link. A mouse opens it
          // by pointing, and a screen reader has no use for it.
          if (isOpen || event.nativeEvent.pointerType !== 'touch') return;
          event.preventDefault();
          onOpen(0);
        }}
      >
        <span className="sr-only">{company.name}, </span>
        {company.cover
          ? <Photo item={company.cover} alt="" sizes="(min-width: 900px) 640px, 100vw" fallback={<NoPicture name={company.name} />} />
          : <NoPicture name={company.name} />}
        <span className="tag glass">{company.jobCount ? plural(company.jobCount, 'open job') : 'No open jobs'}</span>
      </Link>
    </li>
  );
};

// Companies side by side. The one you point at opens, with its story underneath.
const CompanyStrip = ({ companies, headingLevel: Heading = 'h3' }) => {
  const [open, setOpen] = useState(Math.min(1, companies.length - 1));
  const after = useDelay();
  const company = companies[open] ?? companies[0];

  return (
    <div>
      <ul className="companies" style={{ '--count': companies.length }}>
        {companies.map((item, index) => (
          <Company key={item._id} company={item} isOpen={item === company} onOpen={(wait) => after(wait, () => setOpen(index))} />
        ))}
      </ul>
      <div key={company._id} className="wrap about-company">
        <div className="rise flex items-center gap-4">
          {company.logo && <Avatar name={company.name} sizes={company.logo} shape="company" />}
          <div className="min-w-0">
            <Heading>{company.name}</Heading>
            <p className="mt-1">{company.location}{company.isDemo && ' (demo)'}</p>
          </div>
        </div>
        <p className="rise line-clamp-4" style={{ '--i': 1 }}>{company.description}</p>
      </div>
    </div>
  );
};

export default CompanyStrip;
