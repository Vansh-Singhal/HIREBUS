import { USER_API } from '../utils/constants.js';
import api, { isGone, toFormData } from './api.js';

const user = (response) => response.user;

// The item was deleted or moved in another tab, so the profile is asked for again.
const catchUp = async (arg, { dispatch, queryFulfilled }) => {
  try {
    await queryFulfilled;
  } catch ({ error }) {
    if (isGone(error) || error?.status === 409) dispatch(userApi.endpoints.me.initiate(undefined, { subscribe: false, forceRefetch: true }));
  }
};

const userApi = api.injectEndpoints({
  endpoints: (build) => ({
    me: build.query({ query: () => ({ url: `${USER_API}/me` }), transformResponse: user }),
    // Jobs carry the reader's own saved and applied state, so they are fetched again.
    login: build.mutation({
      query: (data) => ({ url: `${USER_API}/login`, method: 'post', data }),
      invalidatesTags: (result) => (result ? ['Job', 'Company'] : []),
    }),
    register: build.mutation({
      query: (values) => ({ url: `${USER_API}/register`, method: 'post', data: toFormData(values) }),
      invalidatesTags: (result) => (result ? ['Job', 'Company'] : []),
    }),
    logout: build.mutation({ query: () => ({ url: `${USER_API}/logout`, method: 'post' }) }),

    updateProfile: build.mutation({
      query: ({ onProgress, ...values }) => ({
        url: `${USER_API}/profile/update`, method: 'put', data: toFormData(values), onProgress,
      }),
      transformResponse: user,
    }),
    deletePhoto: build.mutation({
      query: () => ({ url: `${USER_API}/profile/photo`, method: 'delete' }), transformResponse: user,
    }),
    deleteResume: build.mutation({
      query: () => ({ url: `${USER_API}/profile/resume`, method: 'delete' }), transformResponse: user,
    }),
    // The link works for a few minutes, so it is never kept.
    getResume: build.query({
      query: ({ userId }) => ({ url: `${USER_API}/${userId}/resume` }),
      transformResponse: (response) => response.resume,
      keepUnusedDataFor: 0,
    }),

    addPortfolioItem: build.mutation({
      query: ({ onProgress, ...values }) => ({
        url: `${USER_API}/portfolio`, method: 'post', data: toFormData(values), onProgress,
      }),
      transformResponse: user,
    }),
    updatePortfolioItem: build.mutation({
      query: ({ itemId, ...data }) => ({ url: `${USER_API}/portfolio/${itemId}`, method: 'put', data }),
      transformResponse: user,
      onQueryStarted: catchUp,
    }),
    reorderPortfolio: build.mutation({
      query: ({ order }) => ({ url: `${USER_API}/portfolio/order`, method: 'put', data: { order } }),
      transformResponse: user,
      onQueryStarted: catchUp,
    }),
    deletePortfolioItem: build.mutation({
      query: ({ itemId }) => ({ url: `${USER_API}/portfolio/${itemId}`, method: 'delete' }),
      transformResponse: user,
      onQueryStarted: catchUp,
    }),

    getSavedJobs: build.query({
      query: () => ({ url: `${USER_API}/saved` }),
      transformResponse: (response) => response.jobs,
      providesTags: (jobs = []) => ['Saved', ...jobs.map(({ _id }) => ({ type: 'Job', id: _id }))],
      refetchOnMountOrArgChange: true,
    }),
    setSaved: build.mutation({
      query: ({ jobId, saved }) => ({ url: `${USER_API}/saved/${jobId}`, method: saved ? 'post' : 'delete' }),
      invalidatesTags: (result, error, { jobId }) => (isGone(error) ? ['Saved', { type: 'Job', id: jobId }] : []),
      // Marks the job in every list on screen straight away, and undoes it on failure.
      onQueryStarted: async ({ jobId, saved }, { dispatch, getState, queryFulfilled }) => {
        const mark = (draft) => {
          const jobs = [draft, draft.job, ...(draft.jobs ?? []), ...(Array.isArray(draft) ? draft : [])];
          for (const job of jobs) if (job?._id === jobId) job.saved = saved;
        };
        const patches = api.util.selectInvalidatedBy(getState(), [{ type: 'Job', id: jobId }])
          .map(({ endpointName, originalArgs }) => dispatch(api.util.updateQueryData(endpointName, originalArgs, mark)));
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((patch) => patch.undo());
        }
      },
    }),
  }),
});

export default userApi;
export const {
  useMeQuery, useLoginMutation, useRegisterMutation, useLogoutMutation, useUpdateProfileMutation, useDeletePhotoMutation,
  useDeleteResumeMutation, useGetResumeQuery, useLazyGetResumeQuery, useAddPortfolioItemMutation,
  useUpdatePortfolioItemMutation, useReorderPortfolioMutation, useDeletePortfolioItemMutation, useGetSavedJobsQuery,
  useSetSavedMutation,
} = userApi;
