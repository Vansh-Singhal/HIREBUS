import { LuExternalLink, LuMapPin, LuPencil } from 'react-icons/lu';
import { useParams } from 'react-router-dom';
import usePageTitle from '../../../hooks/usePageTitle.js';
import { isGone } from '../../../redux/api.js';
import { useGetCompanyQuery } from '../../../redux/companyApi.js';
import { plural, shortUrl } from '../../../utils/format.js';
import Gallery from '../../media/Gallery.jsx';
import JobRows from '../../shared/JobRow.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import { EmptyState, ErrorState, LoadError, Skeleton } from '../../ui/States.jsx';

const CompanyPage = () => {
  const { id } = useParams();
  const { currentData, error, refetch } = useGetCompanyQuery(id);
  const data = isGone(error) ? undefined : currentData;
  const company = data?.company;
  usePageTitle(isGone(error) ? 'Company not found' : company?.name ?? 'Company');

  if (error && !data) {
    return (
      <div className="wrap pt-12">
        <ErrorState
          headingLevel="h1"
          error={error}
          onRetry={refetch}
          title={error.status === 404 ? 'This company page is gone' : undefined}
          action={<Button variant="primary" to="/browse">See all companies</Button>}
        />
      </div>
    );
  }
  if (!company) {
    return (
      <div role="status" className="wrap grid gap-4 pt-12">
        <span className="sr-only">Loading company</span>
        <Skeleton className="h-16 max-w-xl" />
        <Skeleton className="mt-4 h-80" />
      </div>
    );
  }

  return (
    <div className="wrap">
      <header className="flex flex-wrap items-start gap-x-6 gap-y-5 pt-8 pb-8 sm:pt-12">
        <Avatar name={company.name} sizes={company.logo} shape="company" size="lg" />
        <div className="min-w-0 grow basis-72">
          <h1 className="text-title break-words">{company.name}</h1>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-muted">
            {company.location && (
              <span className="inline-flex items-center gap-1.5"><LuMapPin aria-hidden="true" className="size-5" />{company.location}</span>
            )}
            {company.website && (
              <a href={company.website} target="_blank" rel="noreferrer nofollow" className="text-link inline-flex max-w-full items-center gap-1.5 font-bold text-ink">
                <span className="truncate">{shortUrl(company.website)}</span>
                <LuExternalLink aria-hidden="true" className="size-4 shrink-0" />
              </a>
            )}
          </p>
        </div>
        {company.isOwner && <Button icon={LuPencil} to={`/admin/company/${company._id}/edit`}>Edit company</Button>}
      </header>

      <LoadError data={data} error={error} onRetry={refetch} />
      <Gallery items={company.gallery} name={company.name} />

      {company.description && (
        <section className="mt-10">
          <h2 className="text-heading">About</h2>
          <p className="mt-3 max-w-[68ch] break-words whitespace-pre-line">{company.description}</p>
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-5 text-heading">{data.jobs.length ? plural(data.jobs.length, 'open job') : 'Open jobs'}</h2>
        {data.jobs.length > 0
          ? <JobRows jobs={data.jobs} showCompany={false} headingLevel="h3" />
          : <EmptyState title="Nothing open right now" action={<Button to="/jobs">See all jobs</Button>} />}
      </section>
    </div>
  );
};

export default CompanyPage;
