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

// The top of the page: the photo, the name, and what can be done with the photo.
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
    <header className="flex flex-wrap items-center gap-x-9 gap-y-6">
      <div style={{ viewTransitionName: 'avatar' }}><Avatar name={user.fullname} sizes={photo} size="xl" /></div>
      <div className="min-w-0 grow basis-72">
        <h1 className="w-fit text-section" style={{ viewTransitionName: 'person' }}>{user.fullname}</h1>
        <div className="mt-5 flex flex-wrap gap-2">
          <FileButton accept={IMAGE_ACCEPT} label={photo ? 'Change photo' : 'Add photo'} busy={upload.busy} onPick={pick} />
          {photo && <Button variant="plain" busy={isLoading} onClick={remove}>Remove photo</Button>}
        </div>
        {upload.busy && <div className="mt-4 max-w-60"><ProgressBar value={upload.value} label="Photo upload" /><p className="mt-1.5 text-small">{upload.label}</p></div>}
        <div role="alert"><FieldError>{upload.error}</FieldError></div>
      </div>
    </header>
  );
};

export default PhotoEditor;
