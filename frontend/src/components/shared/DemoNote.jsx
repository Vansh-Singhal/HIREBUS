// Real companies stand in as examples. This says so, and shows the way to their own jobs.
const DemoNote = ({ company, className = '', children }) => (
  <p className={`text-small ${className}`}>
    {children}{' '}
    {company.website && <a href={company.website} target="_blank" rel="noreferrer nofollow" className="text-link">See their real jobs</a>}
  </p>
);

export default DemoNote;
