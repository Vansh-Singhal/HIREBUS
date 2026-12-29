// Whoever clicks a link goes there. Anything that moves the page later, such as a timer or
// a slow answer, asks here first.
let router;

export const setRouter = (next) => {
  router = next;
};

// True once something on the page at `pathname` is about to be left: another page is on its
// way, for example while its code downloads, or has opened but isn't on screen yet.
export const isLeaving = (pathname) => (
  router.state.navigation.state !== 'idle' || router.state.location.pathname !== pathname
);

// Call it before waiting. The result tells whether the person has gone somewhere else since.
export const watchForLeaving = () => {
  const { pathname } = router.state.location;
  return () => isLeaving(pathname);
};
