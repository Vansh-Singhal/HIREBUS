const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'narrow' });
const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatDate = (value) => {
  const date = new Date(value);
  return (date.getFullYear() === new Date().getFullYear() ? shortDate : longDate).format(date);
};

const capital = (text) => text[0].toUpperCase() + text.slice(1);

export const timeAgo = (value) => {
  const elapsed = Date.now() - new Date(value);
  if (elapsed < HOUR) return 'Just now';
  if (elapsed < DAY) return capital(relative.format(-Math.floor(elapsed / HOUR), 'hour'));
  if (elapsed < 14 * DAY) return capital(relative.format(-Math.floor(elapsed / DAY), 'day'));
  return formatDate(value);
};

export const isNew = (value) => Date.now() - new Date(value) < DAY;

export const plural = (count, one, many = `${one}s`) => `${count.toLocaleString('en-IN')} ${count === 1 ? one : many}`;

export const initials = (name = '') => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words;
  return letters.map((word) => [...word][0].toUpperCase()).join('') || '?';
};

// "https://www.example.com/" -> "example.com"
export const shortUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// Enough to draw the top of the job page before it has loaded. Nothing personal,
// because the browser keeps it with its history.
export const jobPreview = ({ title, company, picture, jobType, location, salary, experience, position, createdAt }) => (
  { title, company, picture, jobType, location, salary, experience, position, createdAt }
);

// "Pune, India" -> "Pune"
export const city = (location) => location.split(',')[0];

// "Photo", or "Video, 8 s" when the length is known.
export const mediaKind = ({ kind, duration }) => {
  if (kind !== 'video') return 'Photo';
  return duration ? `Video, ${Math.round(duration)} s` : 'Video';
};
