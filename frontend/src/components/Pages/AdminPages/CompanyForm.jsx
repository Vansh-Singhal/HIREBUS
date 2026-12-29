import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useForm from '../../../hooks/useForm.js';
import { useCreateCompanyMutation, useGetMyCompaniesQuery, useUpdateCompanyMutation } from '../../../redux/companyApi.js';
import { compressImage, IMAGE_ACCEPT } from '../../../utils/files.js';
import { watchForLeaving } from '../../../utils/navigation.js';
import toast from '../../../utils/toast.js';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import { FieldError, TextArea, TextField } from '../../ui/Field.jsx';
import FileButton from '../../ui/FileButton.jsx';
import Notice from '../../ui/Notice.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { ErrorState, LoadingRows } from '../../ui/States.jsx';
import GalleryEditor from './GalleryEditor.jsx';

const LogoPicker = ({ company, onChange, error }) => {
  const [preview, setPreview] = useState(null);
  const [problem, setProblem] = useState('');
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const pick = async (file) => {
    try {
      const small = await compressImage(file);
      setPreview(URL.createObjectURL(small));
      setProblem('');
      onChange(small);
    } catch (failure) {
      setProblem(failure.message);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 py-2">
        {preview
          ? <img src={preview} alt="New logo" className="size-14 rounded-2xl bg-white object-cover" />
          : company?.logo && <Avatar name={company.name} sizes={company.logo} shape="company" />}
        <FileButton accept={IMAGE_ACCEPT} label={preview || company?.logo ? 'Change logo' : 'Choose logo'} inputLabel="Logo" onPick={pick} />
        <p className="text-small text-muted">Optional. A square image works best.</p>
      </div>
      <FieldError>{problem || error}</FieldError>
    </div>
  );
};

const DetailsForm = ({ company }) => {
  const navigate = useNavigate();
  const [create] = useCreateCompanyMutation();
  const [update] = useUpdateCompanyMutation();
  const [logo, setLogo] = useState(null);
  const nameField = company ? 'name' : 'companyName';
  const { errors, busy, formProps } = useForm(async (values) => {
    if (company) {
      await update({ id: company._id, ...values, logo }).unwrap();
      setLogo(null);
      toast.success('Company saved');
      return;
    }
    const hasLeft = watchForLeaving();
    const created = await create({ ...values, logo }).unwrap();
    if (hasLeft()) {
      toast.success('Company added');
      return;
    }
    toast.success('Company added. Now add some photos.');
    navigate(`/admin/company/${created._id}/edit`, { replace: true, viewTransition: true });
  });

  return (
    <form {...formProps} className="grid gap-3">
      <Notice tone="error">{errors.form}</Notice>
      <TextField label="Company name" name={nameField} required maxLength={80} autoComplete="organization" defaultValue={company?.name} error={errors[nameField]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Website" name="website" required inputMode="url" autoComplete="url" placeholder="example.com" defaultValue={company?.website} error={errors.website} />
        <TextField label="Location" name="location" required maxLength={120} placeholder="City, country" defaultValue={company?.location} error={errors.location} />
      </div>
      <TextArea label="Description" name="description" required maxLength={2000} rows={5} defaultValue={company?.description} error={errors.description} hint="What you make, how many of you there are, and what a normal week is like." />
      <LogoPicker company={company} onChange={setLogo} error={errors.logo} />
      <Button type="submit" busy={busy} className="mt-2 justify-self-start">
        {busy ? 'Saving…' : company ? 'Save details' : 'Add company'}
      </Button>
    </form>
  );
};

const Section = ({ title, children }) => (
  <section className="edit-section">
    <h2>{title}</h2>
    <div className="min-w-0">{children}</div>
  </section>
);

export const CreateCompany = () => (
  <div className="wrap page">
    <PageHead title="Add a company" back={{ to: '/admin/company', label: 'Your companies' }}>You can add photos in the next step.</PageHead>
    <Section title="Details"><DetailsForm /></Section>
  </div>
);

const EditCompanyPage = ({ id }) => {
  const [openedAt] = useState(Date.now);
  const { data: latest, fulfilledTimeStamp, error, refetch } = useGetMyCompaniesQuery(undefined, { refetchOnMountOrArgChange: true });
  // Saving sends every field, so a form filled from an older copy would undo newer changes.
  const data = fulfilledTimeStamp >= openedAt ? latest : undefined;
  const company = data?.find(({ _id }) => _id === id);

  return (
    <div className="wrap page">
      <PageHead
        title={company ? company.name : 'Edit company'}
        pageTitle={company ? `Edit ${company.name}` : 'Edit company'}
        back={{ to: '/admin/company', label: 'Your companies' }}
        action={company && <Button variant="soft" to={`/company/${id}`}>See public page</Button>}
      />
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {!data && !error && <LoadingRows count={4} className="h-16" />}
      {data && !company && (
        <ErrorState error={{ status: 404, message: 'You can only edit companies that you added.' }} action={<Button to="/admin/company">Your companies</Button>} />
      )}
      {company && (
        <>
          <Section title="Photos"><GalleryEditor company={company} /></Section>
          <Section title="Details"><DetailsForm company={company} /></Section>
        </>
      )}
    </div>
  );
};

export const EditCompany = () => {
  const { id } = useParams();
  return <EditCompanyPage key={id} id={id} />;
};
