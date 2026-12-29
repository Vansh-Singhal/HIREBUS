import { useState } from 'react';
import { LuFileText } from 'react-icons/lu';
import useUpload from '../../../hooks/useUpload.js';
import useUser from '../../../hooks/useUser.js';
import { useDeleteResumeMutation, useUpdateProfileMutation } from '../../../redux/userApi.js';
import { PDF_ACCEPT } from '../../../utils/files.js';
import toast from '../../../utils/toast.js';
import Button from '../../ui/Button.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import { FieldError } from '../../ui/Field.jsx';
import FileButton from '../../ui/FileButton.jsx';
import ProgressBar from '../../ui/ProgressBar.jsx';

const ResumeEditor = () => {
  const { user } = useUser();
  const [update] = useUpdateProfileMutation();
  const [deleteResume] = useDeleteResumeMutation();
  const [confirming, setConfirming] = useState(false);
  const upload = useUpload(['pdf']);
  const { resume } = user.profile;

  const pick = async (original) => {
    if (await upload.run(original, (file, onProgress) => update({ resume: file, onProgress }).unwrap())) {
      toast.success('Resume saved');
    }
  };

  return (
    <div>
      {resume && (
        <p className="mb-3 flex items-center gap-2 font-semibold">
          <LuFileText aria-hidden="true" className="size-5 shrink-0" /><span className="min-w-0 truncate">{resume.name}</span>
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <FileButton accept={PDF_ACCEPT} label={resume ? 'Replace resume' : 'Add resume'} busy={upload.busy} onPick={pick} />
        {resume && <Button variant="quiet" onClick={() => setConfirming(true)}>Delete resume</Button>}
      </div>
      {upload.busy
        ? <div className="mt-3 max-w-60"><ProgressBar value={upload.value} label="Resume upload" /><p className="mt-1 text-small">{upload.label}</p></div>
        : <p className="mt-2 text-small text-muted">One PDF, up to 5 MB. Only you and recruiters whose jobs you applied to can open it.</p>}
      <div role="alert"><FieldError>{upload.error}</FieldError></div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Delete your resume?"
        confirmLabel="Delete resume"
        onConfirm={async () => {
          await deleteResume().unwrap();
          toast.success('Resume deleted');
        }}
      >
        <p>Recruiters you already applied to won’t be able to open it either.</p>
      </ConfirmDialog>
    </div>
  );
};

export default ResumeEditor;
