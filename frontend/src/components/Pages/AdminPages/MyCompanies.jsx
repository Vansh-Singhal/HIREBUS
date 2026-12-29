import { useState } from 'react';
import { LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useDeleteCompanyMutation, useGetMyCompaniesQuery } from '../../../redux/companyApi.js';
import { plural } from '../../../utils/format.js';
import { COMPANIES_PER_RECRUITER } from '../../../utils/limits.js';
import toast from '../../../utils/toast.js';
import Avatar from '../../ui/Avatar.jsx';
import Button, { IconButton } from '../../ui/Button.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, ErrorState, LoadingRows } from '../../ui/States.jsx';

const MyCompanies = () => {
  const { data, error, refetch } = useGetMyCompaniesQuery();
  const [deleteCompany] = useDeleteCompanyMutation();
  const [removing, setRemoving] = useState(null);
  const isFull = data?.length >= COMPANIES_PER_RECRUITER;

  return (
    <div className="wrap">
      <PageHead
        title="Your companies"
        action={!isFull && <Button variant="primary" icon={LuPlus} to="/admin/company/create">Add a company</Button>}
      >
        {isFull && `You have ${COMPANIES_PER_RECRUITER} companies, which is the limit.`}
      </PageHead>
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {!data && !error && <LoadingRows count={3} className="h-28" label="Loading your companies" />}
      {data?.length === 0 && (
        <EmptyState title="No companies yet" action={<Button variant="primary" to="/admin/company/create">Add a company</Button>}>
          Add your company with photos of the place and the people, then post a job.
        </EmptyState>
      )}
      {data?.length > 0 && (
        <ul className="grid gap-4">
          {data.map((company) => (
            <li key={company._id} className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-panel border-2 border-hairline bg-surface p-5">
              <Avatar name={company.name} sizes={company.logo} shape="company" />
              <div className="min-w-0 grow basis-52">
                <h2 className="text-lead leading-tight font-extrabold break-words">
                  <Link to={`/company/${company._id}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">{company.name}</Link>
                </h2>
                <p className="mt-1 text-small text-muted">
                  {[company.location, plural(company.jobCount, 'job'), company.gallery.length ? plural(company.gallery.length, 'gallery item') : 'no photos yet'].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" icon={LuPlus} to={`/admin/job/create?company=${company._id}`}>Post a job</Button>
                <Button size="sm" icon={LuPencil} to={`/admin/company/${company._id}/edit`}>Edit and photos</Button>
                <IconButton label={`Delete ${company.name}`} icon={LuTrash2} onClick={() => setRemoving(company)} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={`Delete ${removing?.name}?`}
        confirmLabel="Delete company"
        onConfirm={async () => {
          await deleteCompany({ id: removing._id }).unwrap();
          toast.success('Company deleted');
        }}
      >
        <p>
          Its page and photos are deleted
          {removing?.jobCount > 0 && <>, together with {plural(removing.jobCount, 'job')} and every application to {removing.jobCount === 1 ? 'it' : 'them'}</>}.
          This can’t be undone.
        </p>
      </ConfirmDialog>
    </div>
  );
};

export default MyCompanies;
