import { useSearchParams } from 'react-router-dom';
import { useGetCompaniesQuery } from '../../../redux/companyApi.js';
import CompanyStrip from '../../shared/CompanyStrip.jsx';
import Button from '../../ui/Button.jsx';
import PageHead from '../../ui/PageHead.jsx';
import Pagination from '../../ui/Pagination.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

const PER_STRIP = 6;

// Strips of about the same length, so the last one is never a single company.
const stripsOf = (companies) => {
  const count = Math.ceil(companies.length / PER_STRIP);
  const size = Math.ceil(companies.length / count);
  return Array.from({ length: count }, (_, index) => companies.slice(index * size, (index + 1) * size));
};

const Companies = () => {
  const [params] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const { data: last, currentData, error, isFetching, refetch } = useGetCompaniesQuery(page > 1 ? { page } : undefined);
  // The page before stays while the next one loads, but not if that fails.
  const data = currentData ?? (isFetching ? last : undefined);

  return (
    <div className="page">
      <div className="wrap">
        <PageHead title="Look inside" pageTitle="Companies">Every company shows its own place, work and people.</PageHead>
        <LoadError data={data} error={error} onRetry={refetch} />
        {!data && !error && <LoadingRows count={2} className="h-96" label="Loading companies" />}
        {data?.companies.length === 0 && (
          <EmptyState title="No companies yet" action={<Button to="/jobs">See all jobs</Button>}>
            Companies show up here when recruiters add them.
          </EmptyState>
        )}
      </div>
      {data && (
        <>
          <div className="grid gap-10">
            {stripsOf(data.companies).map((companies) => <CompanyStrip key={companies[0]._id} companies={companies} headingLevel="h2" />)}
          </div>
          <div className="wrap"><Pagination page={data.page} pages={data.pages} linkTo={(to) => `/browse?page=${to}`} /></div>
        </>
      )}
    </div>
  );
};

export default Companies;
