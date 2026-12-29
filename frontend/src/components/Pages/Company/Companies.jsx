import { useSearchParams } from 'react-router-dom';
import { useGetCompaniesQuery } from '../../../redux/companyApi.js';
import CompanyCard from '../../shared/CompanyCard.jsx';
import Button from '../../ui/Button.jsx';
import PageHead from '../../ui/PageHead.jsx';
import Pagination from '../../ui/Pagination.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

const Companies = () => {
  const [params] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const { data: last, currentData, error, isFetching, refetch } = useGetCompaniesQuery(page > 1 ? { page } : undefined);
  // The page before stays while the next one loads, but not if that fails.
  const data = currentData ?? (isFetching ? last : undefined);

  return (
    <div className="wrap">
      <PageHead title="Companies">See the people and places behind the jobs.</PageHead>
      <LoadError data={data} error={error} onRetry={refetch} />
      {!data && !error && <LoadingRows count={3} className="h-64" label="Loading companies" />}
      {data && data.companies.length === 0 && (
        <EmptyState title="No companies yet" action={<Button to="/jobs">See all jobs</Button>}>
          Companies show up here when recruiters add them.
        </EmptyState>
      )}
      {data && (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.companies.map((company) => <CompanyCard key={company._id} company={company} />)}
          </ul>
          <Pagination page={data.page} pages={data.pages} linkTo={(to) => `/browse?page=${to}`} />
        </>
      )}
    </div>
  );
};

export default Companies;
