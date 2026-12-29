import { createApi } from '@reduxjs/toolkit/query/react';
import request from './request.js';

// Endpoints are added by userApi, jobApi, companyApi and applicationApi.
const api = createApi({
  reducerPath: 'api',
  baseQuery: request,
  tagTypes: ['Job', 'MyJobs', 'Saved', 'Company', 'Application', 'Applicants'],
  // Going back shows the page at once, and refreshes it if it is older than this.
  keepUnusedDataFor: 300,
  refetchOnMountOrArgChange: 20,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});

// Someone else deleted the record, so lists that still show it are fetched again.
export const isGone = (error) => error?.status === 404;

// For forms that may hold files. Empty text is sent, so a field can be cleared.
export const toFormData = (values) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) {
    if (value === undefined || value === null) continue;
    form.append(name, Array.isArray(value) ? JSON.stringify(value) : value);
  }
  return form;
};

export default api;
