import { useState } from 'react';
import useForm from '../../../hooks/useForm.js';
import {
  useAddGalleryItemMutation, useDeleteGalleryItemMutation, useReorderGalleryMutation, useUpdateGalleryItemMutation,
} from '../../../redux/companyApi.js';
import { GALLERY, VIDEO_SECONDS } from '../../../utils/limits.js';
import toast from '../../../utils/toast.js';
import MediaManager from '../../media/MediaManager.jsx';
import Button from '../../ui/Button.jsx';
import Dialog from '../../ui/Dialog.jsx';
import { TextField } from '../../ui/Field.jsx';
import Notice from '../../ui/Notice.jsx';

const CaptionForm = ({ companyId, item, onDone }) => {
  const [update] = useUpdateGalleryItemMutation();
  const { errors, busy, formProps } = useForm(async ({ caption }) => {
    await update({ id: companyId, itemId: item._id, caption }).unwrap();
    toast.success('Caption saved');
    onDone();
  });
  return (
    <form {...formProps} className="grid gap-3">
      <Notice tone="error">{errors.form}</Notice>
      <TextField label="Caption" name="caption" maxLength={140} defaultValue={item.caption} error={errors.caption} hint="Say what the picture shows. Screen readers read it out." />
      <div className="mt-3 flex gap-2 *:flex-1">
        <Button variant="soft" onClick={onDone}>Cancel</Button>
        <Button type="submit" busy={busy}>Save</Button>
      </div>
    </form>
  );
};

const GalleryEditor = ({ company }) => {
  const [add] = useAddGalleryItemMutation();
  const [reorder] = useReorderGalleryMutation();
  const [remove] = useDeleteGalleryItemMutation();
  const [editing, setEditing] = useState(null);
  const id = company._id;

  return (
    <>
      <MediaManager
        items={company.gallery}
        hasCover
        limits={GALLERY}
        limitText={`Up to ${GALLERY.image} photos and ${GALLERY.video} video of up to ${VIDEO_SECONDS} seconds and 20 MB. The first photo is the cover.`}
        addLabel="Add photo or video"
        nameOf={(item, index) => item.caption || `${item.kind === 'video' ? 'Video' : 'Photo'} ${index + 1}`}
        onAdd={(file, onProgress) => add({ id, file, onProgress }).unwrap()}
        onReorder={(order) => reorder({ id, order }).unwrap()}
        onEdit={setEditing}
        onDelete={(item) => remove({ id, itemId: item._id }).unwrap()}
      />
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit caption">
        {editing && <CaptionForm companyId={id} item={editing} onDone={() => setEditing((now) => (now === editing ? null : now))} />}
      </Dialog>
    </>
  );
};

export default GalleryEditor;
