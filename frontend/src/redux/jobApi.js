import { JOB_API } from '../utils/constants.js';
import api, { isGone } from './api.js';

const jobTags = (jobs = []) => jobs.map(({ _id }) => ({ type: 'Job', id: _id }));

const jobApi = api.injectEndpoints({
  endpoints: (build) => ({
    getJobs: build.query({
      query: (params) => ({ url: `${JOB_API}/get`, params }),
      providesTags: (result) => ['Job', ...jobTags(result?.jobs)],
    }),
    getJob: build.query({
      query: (id) => ({ url: `${JOB_API}/get/${id}` }),
      transformResponse: (response) => response.job,
      providesTags: (result, error, id) => [{ type: 'Job', id }],
    }),
    getMyJobs: build.query({
      query: () => ({ url: `${JOB_API}/admin/get` }),
      transformResponse: (response) => response.jobs,
      providesTags: ['MyJobs'],
    }),
    createJob: build.mutation({
      query: (data) => ({ url: `${JOB_API}/post`, method: 'post', data }),
      invalidatesTags: (result) => (result ? ['MyJobs', 'Job', 'Company'] : []),
    }),
    updateJob: build.mutation({
      query: ({ id, ...data }) => ({ url: `${JOB_API}/admin/update/${id}`, method: 'put', data }),
      invalidatesTags: (result, error, { id }) => (result || isGone(error) ? ['MyJobs', 'Company', 'Applicants', { type: 'Job', id }] : []),
    }),
    deleteJob: build.mutation({
      query: (id) => ({ url: `${JOB_API}/admin/delete/${id}`, method: 'delete' }),
      invalidatesTags: (result, error) => (result || isGone(error) ? ['MyJobs', 'Company', 'Job'] : []),
    }),
  }),
});

export default jobApi;
export const {
  useGetJobsQuery, useGetJobQuery, useGetMyJobsQuery, useCreateJobMutation, useUpdateJobMutation, useDeleteJobMutation,
} = jobApi;
