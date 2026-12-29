import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useForm from '../../../hooks/useForm.js';
import { useGetMyCompaniesQuery } from '../../../redux/companyApi.js';
import { useCreateJobMutation, useGetJobQuery, useUpdateJobMutation } from '../../../redux/jobApi.js';
import { JOB_TYPES } from '../../../utils/constants.js';
import { watchForLeaving } from '../../../utils/navigation.js';
import toast from '../../../utils/toast.js';
import Button from '../../ui/Button.jsx';
import { SelectField, TextArea, TextField } from '../../ui/Field.jsx';
import Notice from '../../ui/Notice.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, ErrorState, LoadingRows } from '../../ui/States.jsx';

const lines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);

const Form = ({ job, companies, companyId }) => {
  const navigate = useNavigate();
  const [create] = useCreateJobMutation();
  const [update] = useUpdateJobMutation();
  const { errors, busy, formProps } = useForm(async ({ requirements, ...values }) => {
    const hasLeft = watchForLeaving();
    const details = { ...values, requirements: lines(requirements) };
    await (job ? update({ id: job._id, ...details }) : create(details)).unwrap();
    toast.success(job ? 'Job saved' : 'Job posted');
    if (!hasLeft()) navigate('/admin/jobs', { viewTransition: true });
  });

  return (
    <form {...formProps} className="grid gap-6">
      <Notice tone="error">{errors.form}</Notice>
      <TextField label="Job title" name="title" required maxLength={120} defaultValue={job?.title} error={errors.title} />
      <div className="grid gap-6 sm:grid-cols-2">
        <SelectField label="Company" name="company" required defaultValue={job?.company?._id ?? companyId ?? (companies.length === 1 ? companies[0]._id : '')} error={errors.company}>
          <option value="" disabled>Choose a company</option>
          {companies.map(({ _id, name }) => <option key={_id} value={_id}>{name}</option>)}
        </SelectField>
        <SelectField label="Job type" name="jobType" required defaultValue={job && job.jobType in JOB_TYPES ? job.jobType : ''} error={errors.jobType}>
          <option value="" disabled>Choose a type</option>
          {Object.keys(JOB_TYPES).map((type) => <option key={type}>{type}</option>)}
        </SelectField>
        <TextField label="Location" name="location" required maxLength={120} placeholder="City, country" defaultValue={job?.location} error={errors.location} />
        <TextField label="Salary" name="salary" required maxLength={80} placeholder="₹12–16 LPA" defaultValue={job?.salary} error={errors.salary} />
        <TextField label="Experience" name="experience" required maxLength={80} placeholder="2–4 years" defaultValue={job?.experience} error={errors.experience} />
        <TextField label="Openings" name="position" type="number" inputMode="numeric" min={1} max={999} required defaultValue={job?.position ?? 1} error={errors.position} />
      </div>
      <TextArea label="Description" name="description" required rows={8} maxLength={5000} defaultValue={job?.description} error={errors.description} hint="What the work is, who it’s with, and what the first months look like." />
      <TextArea label="Requirements" name="requirements" required rows={5} defaultValue={job?.requirements.join('\n')} error={errors.requirements} hint="One on each line, up to 20." />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary" size="lg" busy={busy}>{job ? 'Save changes' : 'Post job'}</Button>
        <Button size="lg" to="/admin/jobs">Cancel</Button>
      </div>
    </form>
  );
};

const JobFormPage = ({ id }) => {
  const [params] = useSearchParams();
  const [openedAt] = useState(Date.now);
  const companies = useGetMyCompaniesQuery();
  const { currentData, fulfilledTimeStamp, error: jobError, refetch } = useGetJobQuery(id, { skip: !id, refetchOnMountOrArgChange: true });
  // Saving sends every field, so a form filled from an older copy would undo newer changes.
  const job = fulfilledTimeStamp >= openedAt ? currentData : undefined;

  const notYours = job && !job.isOwner ? { status: 404, message: 'You can only edit jobs that you posted.' } : null;
  const error = (!companies.data && companies.error) || (!job && jobError) || notYours;
  const loading = !companies.data || (id && !job);

  return (
    <div className="wrap max-w-3xl">
      <PageHead title={id ? 'Edit job' : 'Post a job'} back={{ to: '/admin/jobs', label: 'Your jobs' }} />
      {error && <ErrorState error={error} onRetry={id && jobError ? refetch : companies.refetch} />}
      {!error && loading && <LoadingRows count={4} className="h-16" />}
      {!error && !loading && companies.data.length === 0 && (
        <EmptyState title="Add your company first" action={<Button variant="primary" to="/admin/company/create">Add a company</Button>}>
          Every job belongs to a company, so people can see who they’d work for.
        </EmptyState>
      )}
      {!error && !loading && companies.data.length > 0 && (
        <Form job={job} companies={companies.data} companyId={params.get('company')} />
      )}
    </div>
  );
};

const JobForm = () => {
  const { id } = useParams();
  return <JobFormPage key={id ?? 'new'} id={id} />;
};

export default JobForm;
