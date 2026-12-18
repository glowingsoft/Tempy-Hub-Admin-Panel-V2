import { createApi } from '@reduxjs/toolkit/query/react';
import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';

export const organizationsApi = createApi({
  reducerPath: 'organizationsApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: [
    'Organization',
    'OrganizationModuleAccess',
    'StaffDashboardSettings',
    'ModuleDefinition',
    'OrganizationDashboard',
    'OrganizationSiteDashboard',
    'OrganizationLineDashboard',
    'OrganizationStaffHomeDashboard',
  ],

  endpoints: (builder) => ({
    // Fetch paginated list of organizations with optional filters (page, limit, keyword, status)
    getOrganizations: builder.query({
      query: (params) => ({
        url: API_ROUTES.ORGANIZATIONS,
        method: 'GET',
        params,
      }),
      providesTags: ['Organization'],
    }),

    // Create a new organization with owner details and initial settings
    createOrganization: builder.mutation({
      query: (body) => ({
        url: API_ROUTES.ORGANIZATIONS,
        method: 'POST',
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: ['Organization'],
    }),

    // Fetch single organization details by its organizationId
    getOrganizationById: builder.query({
      query: (organizationId) => ({
        url: API_ROUTES.ORGANIZATION_BY_ID(organizationId),
        method: 'GET',
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, organizationId) => [
        { type: 'Organization', id: organizationId },
      ],
    }),

    // Update organization details (e.g. name, emergency notification settings) by organizationId
    updateOrganization: builder.mutation({
      query: ({ organizationId, ...body }) => ({
        url: API_ROUTES.ORGANIZATION_BY_ID(organizationId),
        method: 'PATCH',
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { organizationId }) => [
        { type: 'Organization', id: organizationId },
        'Organization',
      ],
    }),

    // Fetch enabled module access for a specific organization
    getOrganizationModuleAccess: builder.query({
      query: (organizationId) => ({
        url: API_ROUTES.ORGANIZATION_MODULE_ACCESS(organizationId),
        method: 'GET',
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, organizationId) => [
        { type: 'OrganizationModuleAccess', id: organizationId },
      ],
    }),

    // Update module access for a specific organization
    updateOrganizationModuleAccess: builder.mutation({
      query: ({ organizationId, ...body }) => ({
        url: API_ROUTES.ORGANIZATION_MODULE_ACCESS(organizationId),
        method: 'PUT',
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { organizationId }) => [
        { type: 'OrganizationModuleAccess', id: organizationId },
        { type: 'Organization', id: organizationId },
      ],
    }),

    // Fetch paginated list of all system-wide module definitions / platform module catalog
    getModuleDefinitions: builder.query({
      query: (params) => ({
        url: API_ROUTES.MODULE_DEFINITIONS,
        method: 'GET',
        params,
      }),
      transformResponse: (res) => ({
        data: res?.data ?? [],
        meta: res?.meta ?? {},
      }),
      providesTags: ['ModuleDefinition'],
    }),

    // GET /admin/organizations/:organizationId/dashboard
    //   ?period=thisWeek|thisMonth|thisQuarter&branchId=
    //   (both optional; branchId omitted = all sites)
    getOrganizationDashboard: builder.query({
      extraOptions: { disableToast: true },
      query: ({ organizationId, period, branchId } = {}) => ({
        url: API_ROUTES.ORGANIZATION_DASHBOARD(organizationId),
        method: 'GET',
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        params: {
          ...(period ? { period } : {}),
          ...(branchId ? { branchId } : {}),
        },
      }),
      transformResponse: (res) => res?.data ?? {},
      providesTags: (result, error, { organizationId } = {}) => [
        { type: 'OrganizationDashboard', id: organizationId },
      ],
    }),

   
    getOrganizationComplianceTrackers: builder.query({
      extraOptions: { disableToast: true },
      query: ({ organizationId, period, branchId, departmentId, keyword, page, limit } = {}) => ({
        url: API_ROUTES.ORGANIZATION_DASHBOARD_COMPLIANCE_TRACKERS(organizationId),
        method: 'GET',
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        params: {
          ...(period ? { period } : {}),
          ...(branchId && branchId !== 'all' ? { branchId } : {}),
          ...(departmentId ? { departmentId } : {}),
          ...(keyword ? { keyword } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
        },
      }),
      transformResponse: (res) => ({ data: res?.data ?? {}, meta: res?.meta ?? {} }),
      providesTags: (result, error, { organizationId } = {}) => [
        { type: 'OrganizationDashboard', id: `${organizationId}-compliance-trackers` },
      ],
    }),

    getOrganizationSiteDashboard: builder.query({
      extraOptions: { disableToast: true },
      query: ({ organizationId, period } = {}) => ({
        url: API_ROUTES.ORGANIZATION_SITE_DASHBOARD(organizationId),
        method: 'GET',
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        params: {
          ...(period ? { period } : {}),
        },
      }),
      transformResponse: (res) => res?.data ?? {},
      providesTags: (result, error, { organizationId, period } = {}) => [
        { type: 'OrganizationSiteDashboard', id: `${organizationId || 'NA'}-${period || 'NA'}` },
      ],
    }),

    getOrganizationLineDashboard: builder.query({
      extraOptions: { disableToast: true },
      query: (organizationId) => ({
        url: API_ROUTES.ORGANIZATION_LINE_DASHBOARD(organizationId),
        method: 'GET',
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? {},
      providesTags: (result, error, organizationId) => [
        { type: 'OrganizationLineDashboard', id: organizationId },
      ],
    }),

    getOrganizationStaffHomeDashboard: builder.query({
      extraOptions: { disableToast: true },
      query: (organizationId) => ({
        url: API_ROUTES.ORGANIZATION_STAFF_HOME_DASHBOARD(organizationId),
        method: 'GET',
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? {},
      providesTags: (result, error, organizationId) => [
        { type: 'OrganizationStaffHomeDashboard', id: organizationId },
      ],
    }),

    // Fetch staff dashboard settings for a specific organization
    getStaffDashboardSettings: builder.query({
      query: (organizationId) => ({
        url: API_ROUTES.ORGANIZATION_STAFF_DASHBOARD_SETTINGS(organizationId),
        method: 'GET',
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, organizationId) => [
        { type: 'StaffDashboardSettings', id: organizationId },
      ],
    }),

    // Update staff dashboard settings for a specific organization
    updateStaffDashboardSettings: builder.mutation({
      query: ({ organizationId, ...body }) => ({
        url: API_ROUTES.ORGANIZATION_STAFF_DASHBOARD_SETTINGS(organizationId),
        method: 'PUT',
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { organizationId }) => [
        { type: 'StaffDashboardSettings', id: organizationId },
      ],
    }),
  }),
});

export const {
  useGetOrganizationsQuery,
  useGetOrganizationByIdQuery,
  useCreateOrganizationMutation,
  useUpdateOrganizationMutation,
  useGetOrganizationModuleAccessQuery,
  useUpdateOrganizationModuleAccessMutation,
  useGetModuleDefinitionsQuery,
  useGetOrganizationDashboardQuery,
  useGetOrganizationComplianceTrackersQuery,
  useGetOrganizationSiteDashboardQuery,
  useGetOrganizationLineDashboardQuery,
  useGetOrganizationStaffHomeDashboardQuery,
  useGetStaffDashboardSettingsQuery,
  useUpdateStaffDashboardSettingsMutation,
} = organizationsApi;
