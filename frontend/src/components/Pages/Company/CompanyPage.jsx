import { LuExternalLink } from 'react-icons/lu';
import { useParams } from 'react-router-dom';
import useChosenJob from '../../../hooks/useChosenJob.js';
import usePageTitle from '../../../hooks/usePageTitle.js';
import { isGone } from '../../../redux/api.js';
import { useGetCompanyQuery } from '../../../redux/companyApi.js';
import { plural, shortUrl } from '../../../utils/format.js';
import Gallery from '../../media/Gallery.jsx';
import DemoNote from '../../shared/DemoNote.jsx';
import { JobRows } from '../../shared/JobRows.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import { BackLink } from '../../ui/PageHead.jsx';
import { ErrorState, LoadError, Skeleton } from '../../ui/States.jsx';

const CompanyPage = () => {
  const { id } = useParams();
  const { currentData, error, refetch } = useGetCompanyQuery(id);
  const data = isGone(error) ? undefined : currentData;
  const company = data?.company;
  const [chosen, choose] = useChosenJob(data?.jobs);
  usePageTitle(isGone(error) ? 'Company not found' : company?.name ?? 'Company');

  if (error && !data) {
    return (
      <div className="wrap page">
        <ErrorState
          headingLevel="h1"
          error={error}
          onRetry={refetch}
          title={error.status === 404 ? 'This company page is gone' : undefined}
          action={<Button to="/browse">See all companies</Button>}
        />
      </div>
    );
  }
  if (!company) {
    return (
      <div role="status" className="wrap page grid gap-5">
        <span className="sr-only">Loading company</span>
        <Skeleton className="h-16 max-w-xl" />
        <Skeleton className="mt-4 h-80" />
      </div>
    );
  }

  return (
    <div className="wrap page">
      <BackLink to="/browse">All companies</BackLink>
      <header className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="min-w-0">
          <h1>{company.name}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-lead text-muted">
            {company.logo && <Avatar name={company.name} sizes={company.logo} shape="company" />}
            {company.location && <p>{company.location}</p>}
            {company.website && (
              <a href={company.website} target="_blank" rel="noreferrer nofollow" className="text-link inline-flex max-w-full items-center gap-1.5 py-2 text-ink">
                <span className="truncate">{shortUrl(company.website)}</span>
                <LuExternalLink aria-hidden="true" className="size-4 shrink-0" />
              </a>
            )}
          </div>
        </div>
        {company.isDemo && <DemoNote company={company} className="max-w-[40ch]">This is a demo page. {company.name} didn’t make it and has nothing to do with this site.</DemoNote>}
        {company.isOwner && <Button variant="soft" to={`/admin/company/${company._id}/edit`}>Edit company</Button>}
      </header>

      <LoadError data={data} error={error} onRetry={refetch} />
      <Gallery items={company.gallery} name={company.name} lead />

      {company.description && (
        <section className="mt-20">
          <h2 className="sr-only">About</h2>
          <p className={`statement ${company.description.length > 180 ? 'is-long' : ''}`}>{company.description}</p>
        </section>
      )}

      <section className="mt-20 max-w-4xl">
        <h2 className="mb-6 text-section">{data.jobs.length ? plural(data.jobs.length, 'open job') : 'Nothing open right now'}</h2>
        {data.jobs.length > 0
          ? <JobRows jobs={data.jobs} chosen={chosen} onChoose={choose} showCompany={false} headingLevel="h3" />
          : <Button variant="soft" to="/jobs">See all jobs</Button>}
      </section>
    </div>
  );
};

export default CompanyPage;
