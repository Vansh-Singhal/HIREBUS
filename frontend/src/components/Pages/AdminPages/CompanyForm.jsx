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
      <p className="mb-1.5 font-bold">Logo <span className="font-normal text-muted">(optional)</span></p>
      <div className="flex items-center gap-4">
        {preview
          ? <img src={preview} alt="New logo" className="size-14 rounded-control bg-white object-cover ring-1 ring-hairline" />
          : company?.logo && <Avatar name={company.name} sizes={company.logo} shape="company" />}
        <FileButton accept={IMAGE_ACCEPT} label={preview || company?.logo ? 'Change logo' : 'Choose logo'} inputLabel="Logo" onPick={pick} />
      </div>
      <p className="mt-1.5 text-small text-muted">A square image works best.</p>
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
    <form {...formProps} className="grid gap-6">
      <Notice tone="error">{errors.form}</Notice>
      <TextField label="Company name" name={nameField} required maxLength={80} autoComplete="organization" defaultValue={company?.name} error={errors[nameField]} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label="Website" name="website" required inputMode="url" autoComplete="url" placeholder="example.com" defaultValue={company?.website} error={errors.website} />
        <TextField label="Location" name="location" required maxLength={120} placeholder="City, country" defaultValue={company?.location} error={errors.location} />
      </div>
      <TextArea label="Description" name="description" required maxLength={2000} rows={6} defaultValue={company?.description} error={errors.description} hint="What you make, how many of you there are, and what a normal week is like." />
      <LogoPicker company={company} onChange={setLogo} error={errors.logo} />
      <Button type="submit" variant="primary" size="lg" busy={busy} className="justify-self-start">
        {busy ? 'Saving…' : company ? 'Save details' : 'Add company'}
      </Button>
    </form>
  );
};

export const CreateCompany = () => (
  <div className="wrap max-w-3xl">
    <PageHead title="Add a company" back={{ to: '/admin/company', label: 'Your companies' }}>You can add photos in the next step.</PageHead>
    <DetailsForm />
  </div>
);

const EditCompanyPage = ({ id }) => {
  const [openedAt] = useState(Date.now);
  const { data: latest, fulfilledTimeStamp, error, refetch } = useGetMyCompaniesQuery(undefined, { refetchOnMountOrArgChange: true });
  // Saving sends every field, so a form filled from an older copy would undo newer changes.
  const data = fulfilledTimeStamp >= openedAt ? latest : undefined;
  const company = data?.find(({ _id }) => _id === id);

  return (
    <div className="wrap max-w-3xl">
      <PageHead
        title={company ? `Edit ${company.name}` : 'Edit company'}
        back={{ to: '/admin/company', label: 'Your companies' }}
        action={company && <Button to={`/company/${id}`}>See public page</Button>}
      />
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {!data && !error && <LoadingRows count={4} className="h-16" />}
      {data && !company && (
        <ErrorState error={{ status: 404, message: 'You can only edit companies that you added.' }} action={<Button to="/admin/company">Your companies</Button>} />
      )}
      {company && (
        <>
          <section className="mb-12">
            <h2 className="mb-4 text-heading">Photos and video</h2>
            <GalleryEditor company={company} />
          </section>
          <section className="border-t-2 border-hairline pt-8">
            <h2 className="mb-5 text-heading">Details</h2>
            <DetailsForm company={company} />
          </section>
        </>
      )}
    </div>
  );
};

export const EditCompany = () => {
  const { id } = useParams();
  return <EditCompanyPage key={id} id={id} />;
};
