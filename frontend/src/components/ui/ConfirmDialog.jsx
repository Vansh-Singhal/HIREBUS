import { useState } from 'react';
import toast from '../../utils/toast.js';
import Button from './Button.jsx';
import Dialog from './Dialog.jsx';
import Notice from './Notice.jsx';

// Asks before something that can't be undone. `onConfirm` may return a promise.
const ConfirmDialog = ({ open, onClose, title, confirmLabel, onConfirm, children }) => {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const close = () => {
    setProblem('');
    onClose();
  };

  const confirm = async () => {
    setBusy(true);
    setProblem('');
    try {
      await onConfirm();
      close();
    } catch (error) {
      if (error.status === 404) {
        // Already deleted somewhere else, so there is nothing left to confirm.
        toast.error(error.message);
        close();
      } else setProblem(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} title={title} locked={busy}>
      <div className="text-muted">{children}</div>
      <Notice tone="error" className="mt-4">{problem}</Notice>
      <div className="mt-7 flex flex-wrap gap-2 *:flex-1">
        <Button variant="soft" disabled={busy} onClick={close}>Cancel</Button>
        <Button variant="danger" busy={busy} onClick={confirm}>{busy ? 'Deleting…' : confirmLabel}</Button>
      </div>
    </Dialog>
  );
};

export default ConfirmDialog;
