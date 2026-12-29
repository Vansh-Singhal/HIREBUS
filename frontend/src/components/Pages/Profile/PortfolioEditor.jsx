import { useEffect, useState } from 'react';
import useForm from '../../../hooks/useForm.js';
import useUpload from '../../../hooks/useUpload.js';
import useUser from '../../../hooks/useUser.js';
import {
  useAddPortfolioItemMutation, useDeletePortfolioItemMutation, useReorderPortfolioMutation, useUpdatePortfolioItemMutation,
} from '../../../redux/userApi.js';
import { PORTFOLIO, VIDEO_SECONDS } from '../../../utils/limits.js';
import toast from '../../../utils/toast.js';
import MediaManager from '../../media/MediaManager.jsx';
import Button from '../../ui/Button.jsx';
import Dialog from '../../ui/Dialog.jsx';
import { TextArea, TextField } from '../../ui/Field.jsx';
import Notice from '../../ui/Notice.jsx';
import ProgressBar from '../../ui/ProgressBar.jsx';

const FilePreview = ({ file }) => {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const next = URL.createObjectURL(file);
    // The address can only be made once the file is here, and must be released after.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  if (!url) return <div className="h-44" />;
  return file.type.startsWith('video/')
    ? <video src={url} muted controls className="h-44 w-full rounded-control bg-panel object-contain" />
    : <img src={url} alt="" className="h-44 w-full rounded-control bg-sunken object-contain" />;
};

// Adds a new item when `file` is given, or edits `item`.
const ItemForm = ({ file, item, onDone }) => {
  const [add] = useAddPortfolioItemMutation();
  const [update] = useUpdatePortfolioItemMutation();
  const upload = useUpload(['image', 'video']);
  const { errors, busy, formProps } = useForm(async (values) => {
    if (item) {
      await update({ itemId: item._id, ...values }).unwrap();
      toast.success('Portfolio item saved');
      onDone();
      return;
    }
    let failure;
    const sent = await upload.run(file, async (ready, onProgress) => {
      try {
        await add({ file: ready, onProgress, ...values }).unwrap();
      } catch (error) {
        failure = error;
        throw error;
      }
    });
    if (failure?.fields && !failure.fields.file) throw failure;
    if (sent) {
      toast.success('Added to your portfolio');
      onDone();
    }
  });

  return (
    <form {...formProps} className="grid gap-4">
      {file && <FilePreview file={file} />}
      <Notice tone="error">{errors.form ?? upload.error}</Notice>
      <TextField label="Title" name="title" required maxLength={80} defaultValue={item?.title} error={errors.title} />
      <TextArea label="Description" name="description" optional rows={3} maxLength={400} defaultValue={item?.description} error={errors.description} />
      <TextField label="Link" name="link" optional inputMode="url" autoComplete="off" placeholder="example.com/project" defaultValue={item?.link} error={errors.link} />
      {upload.busy && <div><ProgressBar value={upload.value} label="Upload progress" /><p className="mt-1 text-small font-semibold">{upload.label}</p></div>}
      <div className="flex flex-wrap justify-end gap-3">
        <Button onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="primary" busy={busy}>{item ? 'Save' : 'Add to portfolio'}</Button>
      </div>
    </form>
  );
};

const PortfolioEditor = () => {
  const { user } = useUser();
  const [reorder] = useReorderPortfolioMutation();
  const [remove] = useDeletePortfolioItemMutation();
  // { file } while adding, { item } while editing.
  const [form, setForm] = useState(null);

  return (
    <>
      <MediaManager
        items={user.profile.portfolio}
        limits={PORTFOLIO}
        limitText={`Up to ${PORTFOLIO.total} items. One can be a video, up to ${VIDEO_SECONDS} seconds and 20 MB.`}
        addLabel="Add image or video"
        nameOf={(item) => item.title}
        onPick={(file) => setForm({ file })}
        onReorder={(order) => reorder({ order }).unwrap()}
        onEdit={(item) => setForm({ item })}
        onDelete={(item) => remove({ itemId: item._id }).unwrap()}
      />
      <Dialog open={Boolean(form)} onClose={() => setForm(null)} title={form?.item ? 'Edit portfolio item' : 'Add to your portfolio'}>
        {form && <ItemForm {...form} onDone={() => setForm((now) => (now === form ? null : now))} />}
      </Dialog>
    </>
  );
};

export default PortfolioEditor;
