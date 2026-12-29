import { useState } from 'react';
import { LuArrowRight, LuMinus, LuPlus } from 'react-icons/lu';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useForm from '../../../hooks/useForm.js';
import useStop from '../../../hooks/useStop.js';
import { useGetMyCompaniesQuery } from '../../../redux/companyApi.js';
import { useCreateJobMutation, useGetJobQuery, useUpdateJobMutation } from '../../../redux/jobApi.js';
import { JOB_TYPES } from '../../../utils/constants.js';
import { city } from '../../../utils/format.js';
import { watchForLeaving } from '../../../utils/navigation.js';
import toast from '../../../utils/toast.js';
import BusStop from '../../shared/BusStop.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button, { IconButton } from '../../ui/Button.jsx';
import { FieldError, TextArea, TextField } from '../../ui/Field.jsx';
import Notice from '../../ui/Notice.jsx';
import PageHead from '../../ui/PageHead.jsx';
import { EmptyState, ErrorState, LoadingRows } from '../../ui/States.jsx';

const lines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);

// One of a few things, all in view.
const Choices = ({ label, error, children }) => (
  <fieldset className="choices" role="radiogroup" aria-invalid={error ? true : undefined} tabIndex={error ? -1 : undefined}>
    <legend>{label}</legend>
    {children}
    {error && <div className="w-full"><FieldError>{error}</FieldError></div>}
  </fieldset>
);

const MOST_OPENINGS = 999;

const Openings = ({ error, defaultValue }) => {
  const [count, setCount] = useState(String(defaultValue));
  const step = (by) => setCount(String(Math.max(1, Math.min(MOST_OPENINGS, (parseInt(count, 10) || 0) + by))));
  return (
    <TextField
      label="Openings"
      name="position"
      type="number"
      inputMode="numeric"
      min={1}
      max={MOST_OPENINGS}
      required
      value={count}
      onChange={({ target }) => setCount(target.value)}
      error={error}
      inside={(
        <span className="steps">
          <IconButton label="One fewer opening" icon={LuMinus} onClick={() => step(-1)} />
          <IconButton label="One more opening" icon={LuPlus} onClick={() => step(1)} />
        </span>
      )}
    />
  );
};

const Form = ({ job, companies, companyId, onChange }) => {
  const navigate = useNavigate();
  const stop = useStop();
  const [create] = useCreateJobMutation();
  const [update] = useUpdateJobMutation();
  const { errors, busy, formProps } = useForm(async ({ requirements, ...values }) => {
    const hasLeft = watchForLeaving();
    const details = { ...values, requirements: lines(requirements) };
    await (job ? update({ id: job._id, ...details }) : create(details)).unwrap();
    toast.success(job ? 'Job saved' : 'Job posted');
    // The bus leaves with the new job.
    if (!job && !hasLeft()) await stop?.depart();
    if (!hasLeft()) navigate('/admin/jobs', { viewTransition: true });
  });
  const company = job?.company?._id ?? (companies.some(({ _id }) => _id === companyId) ? companyId : companies[0]._id);

  // Another company brings its own city, unless you wrote a different one.
  const followCompany = ({ target, currentTarget }) => {
    const { location } = currentTarget.elements;
    if (target.name !== 'company' || !['', ...companies.map((item) => item.location)].includes(location.value)) return;
    location.value = companies.find(({ _id }) => _id === target.value).location ?? '';
  };

  return (
    <form
      {...formProps}
      onInput={(event) => {
        formProps.onInput(event);
        followCompany(event);
        onChange(Object.fromEntries(new FormData(event.currentTarget)));
      }}
      className="grid gap-3"
    >
      <Notice tone="error">{errors.form}</Notice>
      <TextField label="Job title" name="title" autoComplete="off" required maxLength={120} defaultValue={job?.title} error={errors.title} />
      <Choices label="Company" error={errors.company}>
        {companies.map(({ _id, name, logo }) => (
          <label key={_id}>
            <input type="radio" name="company" value={_id} required defaultChecked={_id === company} />
            <span>{logo && <Avatar name={name} sizes={logo} shape="company" size="sm" />}<span className="min-w-0 wrap-anywhere">{name}</span></span>
          </label>
        ))}
      </Choices>
      <Choices label="Job type" error={errors.jobType}>
        {JOB_TYPES.map((type, index) => (
          <label key={type}>
            <input type="radio" name="jobType" value={type} required defaultChecked={job ? job.jobType === type : index === 0} />
            <span>{type}</span>
          </label>
        ))}
      </Choices>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <TextField label="Location" name="location" autoComplete="off" required maxLength={120} placeholder="City, country" defaultValue={job?.location ?? companies.find(({ _id }) => _id === company)?.location} error={errors.location} />
        <TextField label="Salary" name="salary" autoComplete="off" required maxLength={80} placeholder="₹12–16 LPA" defaultValue={job?.salary} error={errors.salary} />
        <TextField label="Experience" name="experience" autoComplete="off" required maxLength={80} placeholder="2–4 years" defaultValue={job?.experience} error={errors.experience} />
        <Openings defaultValue={job?.position ?? 1} error={errors.position} />
      </div>
      <TextArea label="Description" name="description" required rows={6} maxLength={5000} defaultValue={job?.description} error={errors.description} hint="What the work is, who it’s with, and what the first months look like." />
      <TextArea label="Requirements" name="requirements" required rows={4} defaultValue={job?.requirements.join('\n')} error={errors.requirements} hint="One on each line, up to 20." />
      <Button type="submit" size="lg" className="mt-2" data-magnetic busy={busy}>
        {job ? 'Save changes' : 'Post job'} <LuArrowRight aria-hidden="true" className="go" />
      </Button>
    </form>
  );
};

// What the departure board and the bus say while you write.
const wordsFor = ({ title, location, salary } = {}, isNew = true) => {
  const place = city(location?.trim() || 'Your city');
  return {
    heading: isNew ? 'Your new job' : 'Editing',
    row: { title: title?.trim() || 'Job title', place, salary: salary?.trim() || 'Salary' },
    side: title?.trim() || 'Job title',
    plate: place,
  };
};

const JobFormPage = ({ id }) => {
  const [params] = useSearchParams();
  const [openedAt] = useState(Date.now);
  const [written, setWritten] = useState(null);
  const companies = useGetMyCompaniesQuery();
  const { currentData, fulfilledTimeStamp, error: jobError, refetch } = useGetJobQuery(id, { skip: !id, refetchOnMountOrArgChange: true });
  // Saving sends every field, so a form filled from an older copy would undo newer changes.
  const job = fulfilledTimeStamp >= openedAt ? currentData : undefined;

  const notYours = job && !job.isOwner ? { status: 404, message: 'You can only edit jobs that you posted.' } : null;
  const error = (!companies.data && companies.error) || (!job && jobError) || notYours;
  const loading = !companies.data || (id && !job);
  const head = <PageHead title={id ? 'Edit job' : 'Post a job'} back={{ to: '/admin/jobs', label: 'Your jobs' }} />;

  // The same words must stay the same object, or the board would flip at every render.
  const words = wordsFor(written ?? job ?? { location: companies.data?.[0]?.location }, !id);
  const [shownWords, setShownWords] = useState(words);
  if (JSON.stringify(words) !== JSON.stringify(shownWords)) setShownWords(words);

  if (!error && !loading && companies.data.length === 0) {
    return (
      <div className="wrap page">
        {head}
        <EmptyState title="Add your company first" action={<Button to="/admin/company/create">Add a company</Button>}>
          Every job belongs to a company, so people can see who they’d work for.
        </EmptyState>
      </div>
    );
  }
  return (
    <section className="split">
      <div className="pane">
        <div>
          {head}
          {error && <ErrorState error={error} onRetry={id && jobError ? refetch : companies.refetch} />}
          {!error && loading && <LoadingRows count={4} className="h-16" />}
          {!error && !loading && <Form job={job} companies={companies.data} companyId={params.get('company')} onChange={setWritten} />}
        </div>
      </div>
      <BusStop view="board" half words={shownWords} className="tone-deep" />
    </section>
  );
};

const JobForm = () => {
  const { id } = useParams();
  return <JobFormPage key={id ?? 'new'} id={id} />;
};

export default JobForm;
