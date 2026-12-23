import { createApi } from '@reduxjs/toolkit/query/react';
import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';

// ----------------------------------------------------------------------

export const peepFloorPlanApi = createApi({
  reducerPath: 'peepFloorPlanApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['PeepFloorSummary', 'PeepRecords', 'PeepExport'],

  endpoints: (builder) => ({
    getPeepFloorSummary: builder.query({
      query: ({ organizationId, branchId } = {}) => ({
        url: API_ROUTES.ORGANIZATION_PEEP_FLOOR_SUMMARY(organizationId),
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        params: branchId && branchId !== 'all' ? { branchId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: ['PeepFloorSummary'],
      keepUnusedDataFor: 30,
    }),

    getPeepRecords: builder.query({
      query: ({ organizationId, page = 1, limit = 10, branchId, peepLevel, keyword, residentId } = {}) => ({
        url: API_ROUTES.ORGANIZATION_PEEP_RECORDS(organizationId),
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        params: {
          page,
          limit,
          branchId: branchId && branchId !== 'all' ? branchId : '',
          peepLevel: peepLevel && peepLevel !== 'all' ? peepLevel : '',
          keyword: keyword ?? '',
          ...(residentId ? { residentId } : {}),
        },
      }),
      transformResponse: (res) => ({
        data: res?.data ?? [],
        meta: res?.meta ?? res?.pagination ?? {},
      }),
      providesTags: ['PeepRecords'],
      keepUnusedDataFor: 30,
    }),

 

    startPeepExport: builder.mutation({
      query: ({ organizationId, branchId, floorPlanId }) => ({
        url: API_ROUTES.ORGANIZATION_PEEP_EXPORTS(organizationId),
        method: 'POST',
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        body: { branchId, ...(floorPlanId ? { floorPlanId } : {}) },
      }),
      transformResponse: (res) => res?.data ?? res,
      extraOptions: { disableToast: true },
    }),

    getPeepExport: builder.query({
      query: ({ organizationId, exportId }) => ({
        url: API_ROUTES.PEEP_EXPORT_BY_ID(organizationId, exportId),
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, { exportId }) => [{ type: 'PeepExport', id: exportId }],
      extraOptions: { disableToast: true },
      keepUnusedDataFor: 0,
    }),

    getPeepExportFile: builder.query({
      query: ({ organizationId, exportId }) => ({
        url: API_ROUTES.PEEP_EXPORT_FILE(organizationId, exportId),
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      extraOptions: { disableToast: true },
      keepUnusedDataFor: 0,
    }),
  }),
});

export const {
  useGetPeepFloorSummaryQuery,
  useGetPeepRecordsQuery,
  useStartPeepExportMutation,
  useGetPeepExportQuery,
  useLazyGetPeepExportFileQuery,
  
} = peepFloorPlanApi;