import { useRef, useState } from 'react';
import toast from '../utils/toast.js';

// For a list that is saved with every change. The new list shows straight away, and goes
// back if it can't be saved. `current` is what is stored now.
const useDraft = (save, current) => {
  const [draft, setDraft] = useState(null);
  const queue = useRef({ busy: false, next: null });
  if (draft && String(draft) === String(current)) setDraft(null);

  const change = async (list) => {
    setDraft(list);
    // One request at a time, so an older list can never arrive last.
    const { current: waiting } = queue;
    waiting.next = list;
    if (waiting.busy) return;
    waiting.busy = true;
    try {
      while (waiting.next) {
        const next = waiting.next;
        waiting.next = null;
        await save(next);
      }
    } catch (error) {
      waiting.next = null;
      setDraft(null);
      toast.error(error.message);
    } finally {
      waiting.busy = false;
    }
  };

  return [draft, change];
};

export default useDraft;
