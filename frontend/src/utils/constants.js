export const APP_NAME = 'NextStop';

export const USER_API = '/api/user';
export const JOB_API = '/api/job';
export const COMPANY_API = '/api/company';
export const APPLICATION_API = '/api/application';

// Each job type has its own line colour. The full class names are here so that
// Tailwind can find them.
export const JOB_TYPES = {
  'Full-time': { bg: 'bg-line-full', color: 'var(--line-full)' },
  'Part-time': { bg: 'bg-line-part', color: 'var(--line-part)' },
  Contract: { bg: 'bg-line-contract', color: 'var(--line-contract)' },
  Internship: { bg: 'bg-line-intern', color: 'var(--line-intern)' },
  Remote: { bg: 'bg-line-remote', color: 'var(--line-remote)' },
};

// The filter for older jobs, whose type may not be in the list.
export const OTHER_TYPE = 'Other';
export const lineFor = (jobType) => JOB_TYPES[jobType] ?? { bg: 'bg-muted', color: 'var(--muted)' };
