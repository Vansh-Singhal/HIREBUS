import usePageTitle from '../../hooks/usePageTitle.js';

// The sign-in and sign-up pages share this board and form layout.
const AuthPage = ({ title, lead, children }) => {
  usePageTitle(title);
  return (
    <div className="wrap grid items-start gap-8 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <div className="on-sign relative overflow-hidden rounded-panel bg-sign p-6 text-sign-ink sm:p-9 lg:sticky lg:top-28 lg:min-h-[26rem]">
        <h1 className="text-title">{title}</h1>
        <p className="mt-3 max-w-sm text-lead">{lead}</p>
        <svg viewBox="0 0 400 180" aria-hidden="true" fill="none" className="absolute -right-10 bottom-0 w-[26rem] max-w-none max-lg:hidden" stroke="currentColor" strokeWidth="9">
          <path d="M-10 150H120L230 40H420" />
          <circle cx="60" cy="150" r="12" fill="var(--sign)" strokeWidth="7" />
          <circle cx="175" cy="95" r="12" fill="var(--sign)" strokeWidth="7" />
          <circle cx="300" cy="40" r="20" fill="var(--surface)" />
        </svg>
      </div>
      <div className="max-w-xl">{children}</div>
    </div>
  );
};

export default AuthPage;
