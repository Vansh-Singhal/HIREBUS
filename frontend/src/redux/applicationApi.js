import { APPLICATION_API } from '../utils/constants.js';
import api, { isGone } from './api.js';

// Puts the changed application into the open applicant list.
const updateApplicant = async ({ id, jobId }, { dispatch, queryFulfilled }) => {
  try {
    const { data } = await queryFulfilled;
    dispatch(applicationApi.util.updateQueryData('getApplicants', jobId, (draft) => {
      const application = draft.applications.find(({ _id }) => _id === id);
      if (application) Object.assign(application, data.application);
    }));
  } catch {
    // The screen that sent it shows the error.
  }
};

const applicationApi = api.injectEndpoints({
  endpoints: (build) => ({
    apply: build.mutation({
      query: (jobId) => ({ url: `${APPLICATION_API}/apply/${jobId}`, method: 'post' }),
      // 409 means they already applied in another tab, so the page has to catch up.
      invalidatesTags: (result, error, jobId) => (result || error?.status === 409 || isGone(error) ? [{ type: 'Job', id: jobId }, 'Application'] : []),
    }),
    getMyApplications: build.query({
      query: () => ({ url: `${APPLICATION_API}/get` }),
      transformResponse: (response) => response.applications,
      providesTags: ['Application'],
      refetchOnMountOrArgChange: true,
    }),
    getApplicants: build.query({
      query: (jobId) => ({ url: `${APPLICATION_API}/applicants/get/${jobId}` }),
      providesTags: ['Applicants'],
      refetchOnMountOrArgChange: true,
    }),
    setStatus: build.mutation({
      query: ({ id, status }) => ({ url: `${APPLICATION_API}/updatestatus/${id}`, method: 'put', data: { status } }),
      onQueryStarted: updateApplicant,
      invalidatesTags: (result, error) => {
        if (isGone(error)) return ['MyJobs', 'Applicants'];
        return result ? ['MyJobs'] : [];
      },
    }),
    markViewed: build.mutation({
      query: ({ id }) => ({ url: `${APPLICATION_API}/viewed/${id}`, method: 'put' }),
      onQueryStarted: updateApplicant,
    }),
  }),
});

export default applicationApi;
export const {
  useApplyMutation, useGetMyApplicationsQuery, useGetApplicantsQuery, useSetStatusMutation, useMarkViewedMutation,
} = applicationApi;
