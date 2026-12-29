import { useCallback, useSyncExternalStore } from 'react';

// Whether a media query matches, for the few things CSS can't decide.
const useMedia = (query) => useSyncExternalStore(
  useCallback((listener) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [query]),
  () => window.matchMedia(query).matches,
);

export default useMedia;
