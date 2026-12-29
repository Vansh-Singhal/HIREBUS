import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import usePageTitle from '../../../hooks/usePageTitle.js';
import { useGetJobsQuery } from '../../../redux/jobApi.js';
import { JOB_TYPES, OTHER_TYPE } from '../../../utils/constants.js';
import { plural } from '../../../utils/format.js';
import JobRows from '../../shared/JobRow.jsx';
import Button from '../../ui/Button.jsx';
import { SelectField } from '../../ui/Field.jsx';
import Pagination from '../../ui/Pagination.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';
import Filters from './Filters.jsx';
import SearchBar from './SearchBar.jsx';

// The address holds the whole search, so it can be shared and the back button works.
const readFilters = (params) => ({
  keyword: params.get('keyword') ?? '',
  location: params.get('location') ?? '',
  jobType: (params.get('jobType') ?? '').split(',').filter((type) => type in JOB_TYPES || type === OTHER_TYPE),
  postedWithin: params.get('postedWithin') ?? '',
  sort: params.get('sort') ?? '',
  page: Number(params.get('page')) || 1,
});

const toParams = ({ jobType, page, ...rest }) => Object.fromEntries(
  Object.entries({ ...rest, jobType: jobType.join(','), page: page > 1 ? page : '' }).filter(([, value]) => value),
);

const Jobs = () => {
  usePageTitle('Jobs');
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const { data: last, currentData, error, isFetching, refetch } = useGetJobsQuery(toParams(filters));
  // Older results stay while new ones load, but not if that fails.
  const data = currentData ?? (isFetching ? last : undefined);

  // Any change starts again from the first page. It shows at once (flushSync), or a second
  // quick click would start from the older filters.
  const change = useCallback((changes) => setParams(
    (current) => toParams({ ...readFilters(current), page: 1, ...changes }),
    { replace: true, preventScrollReset: true, flushSync: true },
  ), [setParams]);
  const setKeyword = useCallback((keyword) => change({ keyword }), [change]);
  const setLocation = useCallback((location) => change({ location }), [change]);

  const clear = () => change({ jobType: [], postedWithin: '' });
  const clearAll = () => setParams({}, { replace: true });
  const activeCount = filters.jobType.length + (filters.postedWithin ? 1 : 0);
  const linkTo = (page) => `/jobs?${new URLSearchParams(toParams({ ...filters, page }))}`;

  return (
    <div className="wrap">
      <header className="pt-8 pb-6 sm:pt-12">
        <h1 className="mb-6 text-title">Jobs</h1>
        <SearchBar keyword={filters.keyword} location={filters.location} onKeyword={setKeyword} onLocation={setLocation} />
      </header>

      <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:gap-10">
        <Filters filters={filters} typeCounts={last?.jobTypes} activeCount={activeCount} onChange={change} onClear={clear} />

        <section aria-label="Results" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="font-bold">
              {data ? plural(data.total, 'job') : error ? '' : 'Loading jobs'}
            </p>
            <SelectField
              label="Sort by"
              hideLabel
              value={filters.sort || 'newest'}
              onChange={({ target }) => change({ sort: target.value === 'newest' ? '' : target.value })}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="openings">Most openings</option>
              <option value="title">Title, A to Z</option>
            </SelectField>
          </div>

          {!isFetching && <LoadError data={data} error={error} onRetry={refetch} />}
          {/* As tall as a full page of jobs, so going back finds its place again. */}
          {!data && !error && <LoadingRows count={12} className="h-44 sm:h-36" label="Loading jobs" />}
          {data && (
            <div aria-busy={isFetching} className={`transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
              {data.jobs.length > 0
                ? <JobRows jobs={data.jobs} />
                : (
                  <EmptyState title="No jobs match this search" action={<Button onClick={clearAll}>Clear search and filters</Button>}>
                    Try a shorter word, another city, or fewer filters.
                  </EmptyState>
                )}
              <Pagination page={data.page} pages={data.pages} linkTo={linkTo} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Jobs;
