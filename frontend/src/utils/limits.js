// The server enforces these. They match backend/config/limits.js.
const MB = 1024 * 1024;

export const FILE_BYTES = { image: 5 * MB, pdf: 5 * MB, video: 20 * MB };
export const VIDEO_SECONDS = 30;
export const GALLERY = { image: 8, video: 1 };
export const PORTFOLIO = { total: 6, video: 1 };
export const COMPANIES_PER_RECRUITER = 10;
