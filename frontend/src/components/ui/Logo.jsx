// An N drawn as a route: two stops, one line, and a ring at the next stop.
export const LogoMark = ({ className = 'size-8' }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none">
    <path d="M7 27V9.5L25 23V11" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="25" cy="7" r="4.25" stroke="var(--signal)" strokeWidth="3.5" />
  </svg>
);

const Logo = () => (
  <span className="inline-flex items-center gap-2 text-[1.375rem] leading-none font-extrabold tracking-tight">
    <LogoMark />
    <span>NextStop</span>
  </span>
);

export default Logo;
