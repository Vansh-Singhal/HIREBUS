import useUpload from '../../../hooks/useUpload.js';
import useUser from '../../../hooks/useUser.js';
import { useDeletePhotoMutation, useUpdateProfileMutation } from '../../../redux/userApi.js';
import { IMAGE_ACCEPT } from '../../../utils/files.js';
import toast from '../../../utils/toast.js';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';
import { FieldError } from '../../ui/Field.jsx';
import FileButton from '../../ui/FileButton.jsx';
import ProgressBar from '../../ui/ProgressBar.jsx';

const PhotoEditor = () => {
  const { user } = useUser();
  const [update] = useUpdateProfileMutation();
  const [deletePhoto, { isLoading }] = useDeletePhotoMutation();
  const upload = useUpload(['image']);
  const { photo } = user.profile;

  const pick = async (original) => {
    if (await upload.run(original, (profilepic, onProgress) => update({ profilepic, onProgress }).unwrap())) {
      toast.success('Photo saved');
    }
  };
  const remove = async () => {
    try {
      await deletePhoto().unwrap();
      toast.success('Photo removed');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-5">
      <Avatar name={user.fullname} sizes={photo} size="lg" />
      <div className="min-w-0 grow basis-60">
        <div className="flex flex-wrap gap-3">
          <FileButton accept={IMAGE_ACCEPT} label={photo ? 'Change photo' : 'Add photo'} busy={upload.busy} onPick={pick} />
          {photo && <Button variant="quiet" busy={isLoading} onClick={remove}>Remove photo</Button>}
        </div>
        {upload.busy
          ? <div className="mt-3 max-w-60"><ProgressBar value={upload.value} label="Photo upload" /><p className="mt-1 text-small">{upload.label}</p></div>
          : <p className="mt-2 text-small text-muted">JPEG, PNG or WebP. It’s made smaller before it’s sent.</p>}
        <div role="alert"><FieldError>{upload.error}</FieldError></div>
      </div>
    </div>
  );
};

export default PhotoEditor;
