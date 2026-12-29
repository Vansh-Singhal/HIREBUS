import { useCallback, useEffect, useRef } from 'react';
import { LuBookmark, LuChevronDown, LuX } from 'react-icons/lu';
import { useSearchParams } from 'react-router-dom';
import useChosenJob from '../../../hooks/useChosenJob.js';
import usePageTitle from '../../../hooks/usePageTitle.js';
import useUser from '../../../hooks/useUser.js';
import { useGetJobsQuery } from '../../../redux/jobApi.js';
import { JOB_TYPES, OTHER_TYPE } from '../../../utils/constants.js';
import { plural } from '../../../utils/format.js';
import { animate, scrollBehavior } from '../../../utils/motion.js';
import { JobRows, JobWindow } from '../../shared/JobRows.jsx';
import Button from '../../ui/Button.jsx';
import Link from '../../ui/Link.jsx';
import Pagination from '../../ui/Pagination.jsx';
import Slider from '../../ui/Slider.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';
import SearchBar from './SearchBar.jsx';

// The address holds the whole search, so it can be shared and the back button works.
const readFilters = (params) => ({
  keyword: params.get('keyword') ?? '',
  location: params.get('location') ?? '',
  jobType: (params.get('jobType') ?? '').split(',').filter((type) => JOB_TYPES.includes(type) || type === OTHER_TYPE),
  postedWithin: params.get('postedWithin') ?? '',
  sort: params.get('sort') ?? '',
  page: Number(params.get('page')) || 1,
});

const toParams = ({ jobType, page, ...rest }) => Object.fromEntries(
  Object.entries({ ...rest, jobType: jobType.join(','), page: page > 1 ? page : '' }).filter(([, value]) => value),
);

// One type at a time. An address can hold several, and those show as one choice.
const TypeTabs = ({ types, chosen, onChoose, isStudent }) => {
  const several = chosen.length > 1;
  const tabs = [
    { label: 'All', value: [] },
    ...types.map((type) => ({ label: type, value: [type] })),
    ...(several ? [{ label: chosen.join(' + '), value: chosen }] : []),
  ];
  const ref = useRef(null);

  // On a phone, the chosen one moves to the middle.
  const choose = (value, button) => {
    const { offsetLeft, offsetWidth } = button;
    ref.current.scrollTo({ left: offsetLeft + offsetWidth / 2 - ref.current.clientWidth / 2, behavior: scrollBehavior() });
    onChoose(value);
  };

  return (
    <div ref={ref} role="group" aria-label="Job type" className="tabs">
      <Slider on={String(chosen) + tabs.length} />
      {tabs.map(({ label, value }) => (
        <button key={label} type="button" aria-pressed={String(value) === String(chosen)} onClick={({ currentTarget }) => choose(value, currentTarget)}>
          {label}
        </button>
      ))}
      {isStudent && <Link to="/saved"><LuBookmark aria-hidden="true" className="size-4" />Saved</Link>}
    </div>
  );
};

const Pick = ({ label, children, ...props }) => (
  <span className="pick">
    <select aria-label={label} {...props}>{children}</select>
    <LuChevronDown aria-hidden="true" />
  </span>
);

// The number rolls up or down when it changes.
const Count = ({ total }) => {
  const ref = useRef(null);
  const last = useRef(total);
  useEffect(() => {
    if (last.current !== total) animate(ref.current, [{ transform: `translateY(${total > last.current ? 70 : -70}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 });
    last.current = total;
  }, [total]);
  return <span ref={ref} className="inline-block tabular-nums">{plural(total, 'job')}</span>;
};

const Jobs = () => {
  usePageTitle('Jobs');
  const { isStudent } = useUser();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const { data: last, currentData, error, isFetching, refetch } = useGetJobsQuery(toParams(filters));
  // Older results stay while new ones load, but not if that fails.
  const data = currentData ?? (isFetching ? last : undefined);
  const [chosen, choose] = useChosenJob(data?.jobs);

  // Any change starts again from the first page. It shows at once (flushSync), or a second
  // quick click would start from the older filters.
  const change = useCallback((changes) => setParams(
    (current) => toParams({ ...readFilters(current), page: 1, ...changes }),
    { replace: true, preventScrollReset: true, flushSync: true },
  ), [setParams]);
  const setKeyword = useCallback((keyword) => change({ keyword }), [change]);

  const hasOther = last?.jobTypes.some(({ type }) => type === OTHER_TYPE) || filters.jobType.includes(OTHER_TYPE);
  const linkTo = (page) => `/jobs?${new URLSearchParams(toParams({ ...filters, page }))}`;

  return (
    <div className="wrap page with-window">
      <div className="min-w-0">
        <h1>Jobs</h1>
        <div className="mt-8 mb-4"><SearchBar value={filters.keyword} onSearch={setKeyword} /></div>
        <TypeTabs
          types={hasOther ? [...JOB_TYPES, OTHER_TYPE] : JOB_TYPES}
          chosen={filters.jobType}
          onChoose={(jobType) => change({ jobType })}
          isStudent={isStudent}
        />
        <div className="mt-6 mb-2 flex min-h-11 flex-wrap items-center gap-x-1">
          <p role="status" className="mr-1 font-medium">{data ? <Count total={data.total} /> : error ? '' : 'Loading jobs'}</p>
          {filters.location && (
            <Button variant="soft" size="sm" aria-label={`In ${filters.location}. Show every city`} onClick={() => change({ location: '' })}>
              in {filters.location} <LuX aria-hidden="true" />
            </Button>
          )}
          <span className="ml-auto flex flex-wrap">
            <Pick label="Posted" value={filters.postedWithin} onChange={({ target }) => change({ postedWithin: target.value })}>
              <option value="">Any time</option>
              <option value="1">Last 24 hours</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </Pick>
            <Pick label="Sort by" value={filters.sort || 'newest'} onChange={({ target }) => change({ sort: target.value === 'newest' ? '' : target.value })}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="openings">Most openings</option>
              <option value="title">Title, A to Z</option>
            </Pick>
          </span>
        </div>

        <section aria-label="Results">
          {!isFetching && <LoadError data={data} error={error} onRetry={refetch} />}
          {/* As tall as a full page of jobs, so going back finds its place again. */}
          {!data && !error && <LoadingRows count={20} className="h-24 max-sm:h-28" label="Loading jobs" />}
          {data && (
            <div aria-busy={isFetching} className={`transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
              {data.jobs.length > 0
                ? <JobRows jobs={data.jobs} chosen={chosen} onChoose={choose} />
                : (
                  <EmptyState title="No jobs match this search" action={<Button onClick={() => setParams({}, { replace: true })}>Show every job</Button>}>
                    Try a shorter word, another city, or fewer filters.
                  </EmptyState>
                )}
              <Pagination page={data.page} pages={data.pages} linkTo={linkTo} />
            </div>
          )}
        </section>
      </div>
      {chosen ? <JobWindow job={chosen} /> : <span />}
    </div>
  );
};

export default Jobs;
