import { useCallback, useEffect, useRef } from 'react';

// Runs one thing after a pause. Asking again, or for `null`, cancels the one before.
const useDelay = () => {
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return useCallback((wait, run) => {
    clearTimeout(timer.current);
    if (wait !== null) timer.current = setTimeout(run, wait);
  }, []);
};

export default useDelay;
