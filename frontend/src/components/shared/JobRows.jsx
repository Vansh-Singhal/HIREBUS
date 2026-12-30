import { useLayoutEffect, useRef, useState } from 'react';
import { useViewTransitionState } from 'react-router-dom';
import { rememberJob } from '../../hooks/useChosenJob.js';
import useDelay from '../../hooks/useDelay.js';
import { STATUS } from '../../utils/constants.js';
import { formatDate, isNew, jobPreview, timeAgo } from '../../utils/format.js';
import { animate } from '../../utils/motion.js';
import JobPicture from '../media/JobPicture.jsx';
import Avatar from '../ui/Avatar.jsx';
import Link from '../ui/Link.jsx';
import SaveButton from './SaveButton.jsx';

const PAUSE = 45;
const MARKER = 20;

const Row = ({ job, isOn, showCompany, headingLevel: Heading, onChoose }) => {
  const to = `/job/${job._id}`;
  const isLeaving = useViewTransitionState(to);
  const place = [showCompany && (job.company?.name ?? 'Company removed'), job.location].filter(Boolean).join(', ');
  return (
    <li
      data-id={job._id}
      className={isOn ? 'is-on' : ''}
      onPointerEnter={({ pointerType }) => pointerType !== 'touch' && onChoose(PAUSE)}
      onPointerLeave={() => onChoose(null)}
      onFocus={({ target }) => target.matches(':focus-visible') && onChoose(0)}
    >
      <Heading style={{ viewTransitionName: isLeaving ? 'title' : undefined }}>
        <Link to={to} state={{ preview: jobPreview(job) }} onClick={() => rememberJob(job._id)}>{job.title}</Link>
      </Heading>
      <p className="aside salary">{job.salary}</p>
      <p className="text-small text-muted">
        {showCompany && job.company?.logo && <Avatar name={job.company.name} sizes={job.company.logo} size="mini" shape="company" />}
        {job.jobType} {showCompany ? 'at' : 'in'} {place}{job.company?.isDemo && ' (demo)'}
      </p>
      <p className="aside text-small text-muted" title={formatDate(job.createdAt)}>
        {job.myApplication
          ? <span className="font-medium text-accent">{STATUS[job.myApplication.status]}</span>
          : <span className={isNew(job.createdAt) ? 'font-medium text-ink' : ''}>{timeAgo(job.createdAt)}</span>}
      </p>
      <span className="thumb" style={{ viewTransitionName: isLeaving ? 'picture' : undefined }}><JobPicture job={job} sizes="82px" /></span>
      <SaveButton job={job} />
    </li>
  );
};

// Jobs in a list, with a mark that glides to the one you point at.
// `chosen` and `onChoose` come from useChosenJob.
export const JobRows = ({ jobs, chosen, onChoose, showCompany = true, headingLevel = 'h2' }) => {
  const list = useRef(null);
  const marker = useRef(null);
  const places = useRef(new Map());
  const markedAt = useRef(null);
  const after = useDelay();

  // Rows that stay in the list glide to their new place, and new ones fade in.
  useLayoutEffect(() => {
    const before = places.current;
    const rows = [...list.current.querySelectorAll('li')];
    places.current = new Map(rows.map((row) => [row.dataset.id, row.offsetTop]));
    if (!before.size) return;
    for (const row of rows) {
      const from = before.get(row.dataset.id);
      if (from === undefined) animate(row, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
      else if (from !== row.offsetTop) animate(row, [{ transform: `translateY(${from - row.offsetTop}px)` }, { transform: 'none' }], { duration: 480 });
    }
  }, [jobs]);

  // The mark stretches on its way, like a drop.
  useLayoutEffect(() => {
    const row = chosen && list.current.querySelector(`[data-id="${chosen._id}"]`);
    if (!row) return;
    const to = row.offsetTop + row.firstElementChild.offsetTop + 5;
    const from = markedAt.current ?? to;
    markedAt.current = to;
    const at = (y, height) => ({ transform: `translateY(${y}px)`, height: `${height}px` });
    Object.assign(marker.current.style, at(to, MARKER));
    if (from === to) return;
    const stretch = Math.min(Math.abs(to - from), 90) * 0.55;
    animate(marker.current, [at(from, MARKER), { ...at(to > from ? to - stretch : to, MARKER + stretch), offset: 0.42 }, at(to, MARKER)], { duration: 480 });
  }, [chosen, jobs]);

  return (
    <div className="rows">
      <span ref={marker} aria-hidden="true" className="marker" />
      <ul ref={list}>
        {jobs.map((job) => (
          <Row
            key={job._id}
            job={job}
            isOn={job === chosen}
            showCompany={showCompany}
            headingLevel={headingLevel}
            onChoose={(wait) => after(wait, () => onChoose(job._id))}
          />
        ))}
      </ul>
    </div>
  );
};

const Pane = ({ job, isFirst }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!isFirst) animate(ref.current, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 650 });
    // Only when it appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span ref={ref}><JobPicture job={job} sizes="440px" eager /></span>;
};

// The window of the bus: the place of the job that is pointed at. Only on wide screens.
export const JobWindow = ({ job }) => {
  const to = `/job/${job._id}`;
  const isLeaving = useViewTransitionState(to);
  // The one before stays underneath while the next one slides over it.
  const [shown, setShown] = useState([job]);
  if (shown.at(-1)._id !== job._id) setShown([...shown.filter(({ _id }) => _id !== job._id).slice(-1), job]);

  return (
    <aside aria-hidden="true" className="window">
      <Link to={to} state={{ preview: jobPreview(job) }} tabIndex={-1} className="pane" style={{ viewTransitionName: isLeaving ? 'picture' : undefined }}>
        {shown.map((item, index) => <Pane key={item._id} job={item} isFirst={index === 0} />)}
      </Link>
      <p><b className="truncate">{job.company?.name}</b><span className="truncate">{job.company?.location}</span></p>
    </aside>
  );
};
