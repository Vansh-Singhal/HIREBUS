import { COMPANY_API } from '../utils/constants.js';
import api, { isGone, toFormData } from './api.js';

const changed = (result, error, { id }) => (result || isGone(error) ? ['Company', { type: 'Company', id }, 'Job', 'MyJobs'] : []);

const companyApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCompanies: build.query({
      query: (params) => ({ url: `${COMPANY_API}/all`, params }),
      providesTags: ['Company'],
    }),
    getCompany: build.query({
      query: (id) => ({ url: `${COMPANY_API}/get/${id}` }),
      // The jobs on the page carry saved and applied state too.
      providesTags: (result) => ['Company', ...(result?.jobs ?? []).map(({ _id }) => ({ type: 'Job', id: _id }))],
    }),
    getMyCompanies: build.query({
      query: () => ({ url: `${COMPANY_API}/get` }),
      transformResponse: (response) => response.companies,
      providesTags: ['Company'],
    }),
    createCompany: build.mutation({
      query: (values) => ({ url: `${COMPANY_API}/register`, method: 'post', data: toFormData(values) }),
      transformResponse: (response) => response.company,
      invalidatesTags: (result) => (result ? ['Company'] : []),
    }),
    updateCompany: build.mutation({
      query: ({ id, ...values }) => ({ url: `${COMPANY_API}/update/${id}`, method: 'put', data: toFormData(values) }),
      invalidatesTags: changed,
    }),
    deleteCompany: build.mutation({
      query: ({ id }) => ({ url: `${COMPANY_API}/delete/${id}`, method: 'delete' }),
      invalidatesTags: changed,
    }),
    addGalleryItem: build.mutation({
      query: ({ id, onProgress, ...values }) => ({
        url: `${COMPANY_API}/${id}/gallery`, method: 'post', data: toFormData(values), onProgress,
      }),
      invalidatesTags: changed,
    }),
    updateGalleryItem: build.mutation({
      query: ({ id, itemId, caption }) => ({ url: `${COMPANY_API}/${id}/gallery/${itemId}`, method: 'put', data: { caption } }),
      invalidatesTags: changed,
    }),
    reorderGallery: build.mutation({
      query: ({ id, order }) => ({ url: `${COMPANY_API}/${id}/gallery/order`, method: 'put', data: { order } }),
      // 409 means the gallery changed in another tab.
      invalidatesTags: (result, error, arg) => (error?.status === 409 ? ['Company'] : changed(result, error, arg)),
    }),
    deleteGalleryItem: build.mutation({
      query: ({ id, itemId }) => ({ url: `${COMPANY_API}/${id}/gallery/${itemId}`, method: 'delete' }),
      invalidatesTags: changed,
    }),
  }),
});

export default companyApi;
export const {
  useGetCompaniesQuery, useGetCompanyQuery, useGetMyCompaniesQuery, useCreateCompanyMutation, useUpdateCompanyMutation,
  useDeleteCompanyMutation, useAddGalleryItemMutation, useUpdateGalleryItemMutation, useReorderGalleryMutation,
  useDeleteGalleryItemMutation,
} = companyApi;
