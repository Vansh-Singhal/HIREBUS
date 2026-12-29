import { useSelector } from 'react-redux';

// Shown when the first answer from the API takes a while.
const WakeNotice = () => {
  const isSlow = useSelector((state) => state.server === 'slow');
  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 top-20 z-30 flex justify-center">
      {isSlow && (
        <div className="toast glass pointer-events-auto max-w-xl px-5! py-3! text-ink!">
          <span aria-hidden="true" className="relative h-1 w-20 shrink-0 rounded-full bg-line">
            <span className="wake-bus absolute -top-1 left-0 h-3 w-7 rounded-full bg-accent" />
          </span>
          <p className="text-small font-normal">
            <strong className="font-semibold">The server is starting up.</strong> It sleeps when nobody is using it, so the first visit can take
            up to a minute. The page fills in by itself.
          </p>
        </div>
      )}
    </div>
  );
};

export default WakeNotice;
