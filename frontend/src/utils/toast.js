// Short messages in the corner. components/ui/Toasts.jsx draws them.
let toasts = [];
let nextId = 1;
const listeners = new Set();

const update = (next) => {
  toasts = next;
  listeners.forEach((listener) => listener());
};

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getToasts = () => toasts;
export const dismiss = (id) => update(toasts.filter((toast) => toast.id !== id));

const show = (tone) => (message) => {
  const id = nextId++;
  update([...toasts.filter((toast) => toast.message !== message), { id, tone, message }].slice(-3));
};

const toast = { success: show('success'), error: show('error') };
export default toast;
