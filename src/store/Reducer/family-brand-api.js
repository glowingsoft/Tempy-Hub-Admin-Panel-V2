import { createApi } from '@reduxjs/toolkit/query/react';

import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';

// ----------------------------------------------------------------------
// Family site branding
//
// GET /admin/organizations/:organizationId/family-brand?branchId=:branchId
// PUT /admin/family/family-brand
//     { branchId, logo, heading, items: [{ title, icon }], colors: { primary, accent, headerText } }
//     `logo` and `items[].icon` are S3 object keys.
// ----------------------------------------------------------------------

const orgHeaders = (organizationId) =>
  organizationId ? { 'x-org-id': organizationId } : undefined;

export const familyBrandApi = createApi({
  reducerPath: 'familyBrandApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['FamilyBrand'],
  endpoints: (builder) => ({
    getFamilyBrand: builder.query({
      // A site with no branding yet may answer 404 — the dialog treats that as "start empty".
      extraOptions: { disableToast: true },
      query: ({ organizationId, branchId } = {}) => ({
        url: API_ROUTES.ORGANIZATION_FAMILY_BRAND(organizationId),
        method: 'GET',
        headers: orgHeaders(organizationId),
        params: { branchId },
      }),
      transformResponse: (res) => res?.data ?? res ?? null,
      providesTags: (result, error, { branchId } = {}) => [{ type: 'FamilyBrand', id: branchId }],
    }),

    updateFamilyBrand: builder.mutation({
      query: ({ organizationId, ...body } = {}) => ({
        url: API_ROUTES.FAMILY_BRAND,
        method: 'PUT',
        headers: orgHeaders(organizationId),
        body,
      }),
      invalidatesTags: (result, error, { branchId } = {}) => [{ type: 'FamilyBrand', id: branchId }],
    }),
  }),
});

export const { useGetFamilyBrandQuery, useUpdateFamilyBrandMutation } = familyBrandApi;
