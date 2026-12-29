import { useState } from 'react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { useDeleteCompanyMutation, useGetMyCompaniesQuery } from '../../../redux/companyApi.js';
import { plural } from '../../../utils/format.js';
import { COMPANIES_PER_RECRUITER } from '../../../utils/limits.js';
import toast from '../../../utils/toast.js';
import MediaTile from '../../media/MediaTile.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button, { IconButton } from '../../ui/Button.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import Link from '../../ui/Link.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, LoadError, LoadingRows } from '../../ui/States.jsx';

const SHOWN = 4;

const MyCompany = ({ company, order, onDelete }) => {
  const editPage = `/admin/company/${company._id}/edit`;
  const facts = [company.location, plural(company.jobCount, 'job'), company.gallery.length ? plural(company.gallery.length, 'gallery item') : 'no photos yet'];
  return (
    <li className="rise mb-16" style={{ '--i': order * 2 }}>
      <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-4">
        {company.logo && <Avatar name={company.name} sizes={company.logo} shape="company" />}
        <div className="min-w-0 grow basis-64">
          <h2 className="text-section">
            <Link to={`/company/${company._id}`} className="transition-colors hover:text-accent">{company.name}</Link>
          </h2>
          <p className="mt-2 text-muted">{facts.filter(Boolean).join(', ')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="soft" to={`/admin/job/create?company=${company._id}`}>Post a job</Button>
          <Button variant="soft" to={editPage}>Edit and photos</Button>
          <IconButton label={`Delete ${company.name}`} icon={LuTrash2} onClick={() => onDelete(company)} />
        </div>
      </div>
      {company.gallery.length > 0 && (
        // The same as "Edit and photos", for a mouse or a finger.
        <Link to={editPage} tabIndex={-1} aria-hidden="true" className="block">
          <ul className="strip">
            {company.gallery.slice(0, SHOWN).map((item) => (
              <li key={item._id}><MediaTile item={item} sizes="(min-width: 900px) 25vw, 50vw" className="size-full" /></li>
            ))}
          </ul>
        </Link>
      )}
    </li>
  );
};

const MyCompanies = () => {
  const { data, error, refetch } = useGetMyCompaniesQuery();
  const [deleteCompany] = useDeleteCompanyMutation();
  const [removing, setRemoving] = useState(null);
  const isFull = data?.length >= COMPANIES_PER_RECRUITER;

  return (
    <div className="wrap page">
      <PageHead
        title="Your companies"
        action={data?.length > 0 && !isFull && <Button icon={LuPlus} to="/admin/company/create">Add a company</Button>}
      >
        {isFull && `You have ${COMPANIES_PER_RECRUITER} companies, which is the limit.`}
      </PageHead>
      <LoadError data={data} error={error} onRetry={refetch} />
      {!data && !error && <LoadingRows count={3} className="h-28" label="Loading your companies" />}
      {data?.length === 0 && (
        <EmptyState title="No companies yet" action={<Button to="/admin/company/create">Add a company</Button>}>
          Add your company with photos of the place and the people, then post a job.
        </EmptyState>
      )}
      {data?.length > 0 && (
        <ul className="mt-14">
          {data.map((company, index) => <MyCompany key={company._id} company={company} order={Math.min(index, 4)} onDelete={setRemoving} />)}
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
