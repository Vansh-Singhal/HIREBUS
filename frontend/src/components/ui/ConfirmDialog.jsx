import { useState } from 'react';
import toast from '../../utils/toast.js';
import Button from './Button.jsx';
import Dialog from './Dialog.jsx';

// Asks before something that can't be undone. `onConfirm` may return a promise.
const ConfirmDialog = ({ open, onClose, title, confirmLabel, onConfirm, children }) => {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={title} locked={busy}>
      <div className="text-muted">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button disabled={busy} onClick={onClose}>Cancel</Button>
        <Button variant="danger" busy={busy} onClick={confirm}>{busy ? 'Deleting…' : confirmLabel}</Button>
      </div>
    </Dialog>
  );
};

export default ConfirmDialog;
