import { createApi } from '@reduxjs/toolkit/query/react';
import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';

// ----------------------------------------------------------------------
// Residents API
//
// GET  /admin/residents?page=&limit=&branchId=&keyword=&admissionStatus=&sort=roomNumber&order=asc|desc
//   sort: roomNumber orders by room number; order controls asc or desc; omitted → backend default order.
//
// POST /admin/residents
//   request:
//   {
//     "name": "James Taylor",
//     "roomNumber": "106",
//     "branchId": "string",
//     "email": "james.taylor@example.com",
//     "phone": "+447700900001",
//     "photoUrl": "S3 object key from POST /upload/s3",   // only sent when a photo is picked; responses return the full URL
//     "admissionStatus": "admitted" | "pending" | "discharged",
//     "visitorPasscode": "48213",
//     "admittedAt": "2026-12-04",
//     "photographyConsent": true,
//     "peep": {
//       "status": "draft",
//       "peepLevel": "low" | "medium" | "high" | null,   // from the answer to question 13 (dependencyLevel)
//       "zone": "Ground",
//       "answers": [
//         { "questionId": "<text question _id>", "value": "Ground floor west" },
//         { "questionId": "<singleSelect question _id>", "value": "<option key>" },
//         { "questionId": "<multiSelect question _id>", "value": ["<option key>"], "otherText": "" }
//       ]
//     }
//   }
//   response: { "message": "string", "data": Resident }
//
// GET /admin/residents/:residentId
//   response: { "message": "string", "data": Resident }
//   Resident also carries:
//     "branch": { _id, name, code },
//     "peep": { _id, peepLevel, status, zone, score, consentStatus, reviewDueAt, lastReviewedAt,
//       "answers": [{ questionId, key, prompt, type, value, otherText, score }],
//       "questions": [{ _id, key, prompt, type, options: [{ key, label, score, exclusive }], allowOther, sortOrder }] }
//
// PATCH /admin/residents/:residentId
//   request (same fields as POST, without branchId / visitorPasscode — the site can't be changed):
//   {
//     "name": "string", "email": "string", "phone": "string", "roomNumber": "string",
//     "admissionStatus": "admitted" | "pending" | "discharged",
//     "admittedAt": "2026-12-04",
//     "peep": { "status": "draft", "peepLevel": "low" | "medium" | "high" | null, "zone"?: "string", "answers"?: [{ questionId, value, otherText? }] }
//   }
//   response: { "message": "string", "data": Resident }
//
// PUT /admin/residents/:residentId/visitor-passcode
//   request: { "visitorPasscode": "string" }
//   response: { "message": "string", "data": Resident }
//
// POST /admin/residents/:residentId/verify-passcode
//   request: { "visitorPasscode": "string" }
//
// GET /admin/residents?page=1&limit=10&keyword=&branchId=&admissionStatus=
//   response: { "message": "string", "data": Resident[], "meta": { currentPage, totalPages, totalRecords, limit, admitted, discharged } }
//
// GET /admin/organizations/:organizationId/residents/:residentId/peep-history?page=1&limit=10
//   response: {
//     "message": "string",
//     "data": [{
//       _id, organizationId, branchId, residentId, actorUserId, entityId, createdAt,
//       "entity": "peep", "action": "created" | "updated",
//       "changes": [{ "field": "peepLevel" | "score" | "answers.<questionKey>" | ..., "from": any, "to": any }],
//       // answers.* from/to are { "value": string | string[], "otherText": "string" }
//       "actor": { _id, name, photoUrl }
//     }],
//     "meta": { currentPage, totalPages, totalRecords, limit }
//   }
//
// GET /admin/organizations/:organizationId/residents/:residentId/peep-pdf?download=true
//   response: the PDF file (binary); Content-Disposition carries the filename
//   error:    JSON, e.g. { "error": "peep_record_not_found", "message": "string" }
// ----------------------------------------------------------------------

const listTag = (organizationId) => ({
  type: 'Resident',
  id: organizationId ? `LIST-${organizationId}` : 'LIST',
});

export const residentsApi = createApi({
  reducerPath: 'residentsApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['Resident', 'ResidentPeepHistory'],

  endpoints: (builder) => ({
    getResidents: builder.query({
      query: ({ organizationId, ...params } = {}) => ({
        url: API_ROUTES.RESIDENTS,
        params,
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => ({ data: res?.data ?? [], meta: res?.meta ?? {} }),
      providesTags: (result, error, { organizationId } = {}) => [
        ...(result?.data?.map(({ _id }) => ({ type: 'Resident', id: _id })) ?? []),
        listTag(organizationId),
      ],
    }),

    getResident: builder.query({
      query: (arg) => {
        const residentId = typeof arg === 'string' ? arg : arg?.residentId;
        const organizationId = typeof arg === 'object' ? arg?.organizationId : undefined;
        return {
          url: API_ROUTES.RESIDENT_BY_ID(residentId),
          method: 'GET',
          headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        };
      },
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, arg) => {
        const residentId = typeof arg === 'string' ? arg : arg?.residentId;
        return [{ type: 'Resident', id: residentId }];
      },
    }),

    createResident: builder.mutation({
      query: ({ organizationId, ...body }) => ({
        url: API_ROUTES.RESIDENTS,
        method: 'POST',
        body,
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      invalidatesTags: (result, error, { organizationId } = {}) => [listTag(organizationId)],
    }),

    updateResident: builder.mutation({
      query: ({ residentId, organizationId, ...body }) => ({
        url: API_ROUTES.RESIDENT_BY_ID(residentId),
        method: 'PATCH',
        body,
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { residentId, organizationId } = {}) => [
        { type: 'Resident', id: residentId },
        { type: 'ResidentPeepHistory', id: residentId },
        listTag(organizationId),
      ],
    }),

    getResidentPeepHistory: builder.query({
      query: ({ organizationId, residentId, page = 1, limit = 10 }) => ({
        url: API_ROUTES.RESIDENT_PEEP_HISTORY(organizationId, residentId),
        method: 'GET',
        params: { page, limit },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => ({ data: res?.data ?? [], meta: res?.meta ?? {} }),
      providesTags: (result, error, { residentId } = {}) => [{ type: 'ResidentPeepHistory', id: residentId }],
    }),

    getResidentPeepPdf: builder.query({
      query: ({ organizationId, residentId }) => ({
        url: API_ROUTES.RESIDENT_PEEP_PDF(organizationId, residentId),
        method: 'GET',
        params: { download: true },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        // Read the PDF as a Blob; errors come back as JSON so their code/message reach the UI.
        responseHandler: async (response) => {
          const contentType = response.headers.get('content-type') || '';
          if (!response.ok || contentType.includes('application/json')) {
            return response.json().catch(() => ({ message: 'Unable to download PEEP PDF' }));
          }
          const disposition = response.headers.get('content-disposition') || '';
          const filename = disposition.match(/filename\*?=(?:UTF-8''|"?)([^";]+)/i)?.[1];
          return {
            blob: await response.blob(),
            filename: filename ? decodeURIComponent(filename.replace(/"/g, '').trim()) : '',
          };
        },
      }),
      extraOptions: { disableToast: true },
      keepUnusedDataFor: 0,
    }),

    updateResidentVisitorPasscode: builder.mutation({
      query: ({ residentId, organizationId, visitorPasscode }) => ({
        url: API_ROUTES.RESIDENT_VISITOR_PASSCODE(residentId),
        method: 'PUT',
        body: { visitorPasscode },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { residentId, organizationId } = {}) => [
        { type: 'Resident', id: residentId },
        listTag(organizationId),
      ],
    }),

    verifyResidentPasscode: builder.mutation({
      query: ({ residentId, organizationId, visitorPasscode }) => ({
        url: API_ROUTES.RESIDENT_VERIFY_PASSCODE(residentId),
        method: 'POST',
        body: { visitorPasscode },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
    }),

    updateResidentRestriction: builder.mutation({
      query: ({ residentId, organizationId, restricted, reason }) => ({
        url: API_ROUTES.RESIDENT_RESTRICTION(residentId),
        method: 'PUT',
        body: {
          restricted,
          ...(restricted ? { reason } : {}),
        },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { residentId, organizationId } = {}) => [
        { type: 'Resident', id: residentId },
        listTag(organizationId),
      ],
    }),

    updateResidentOut: builder.mutation({
      query: ({ residentId, organizationId, out, destination, note, expectedReturnAt }) => ({
        url: API_ROUTES.RESIDENT_OUT(residentId),
        method: 'PUT',
        body: {
          out,
          ...(out
            ? {
                destination,
                note,
                expectedReturnAt,
              }
            : {}),
        },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { residentId, organizationId } = {}) => [
        { type: 'Resident', id: residentId },
        listTag(organizationId),
      ],
    }),
  }),
});

export const {
  useGetResidentsQuery,
  useGetResidentQuery,
  useCreateResidentMutation,
  useUpdateResidentMutation,
  useUpdateResidentVisitorPasscodeMutation,
  useVerifyResidentPasscodeMutation,
  useUpdateResidentRestrictionMutation,
  useUpdateResidentOutMutation,
  useGetResidentPeepHistoryQuery,
  useLazyGetResidentPeepPdfQuery,
} = residentsApi;
