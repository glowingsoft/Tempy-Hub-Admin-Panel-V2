import { createApi } from '@reduxjs/toolkit/query/react';
import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';

// ----------------------------------------------------------------------

export const assignmentsApi = createApi({
  reducerPath: 'assignmentsApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['Assignments', 'Assignment', 'CompetencyMatrix', 'TrainingRecords', 'EvidenceRequests'],

  endpoints: (builder) => ({
    // GET /app/training?page&limit&search&status -> { data: TrainingAssignment[], meta: { statusCounts, compliance } }
    getAppStaffTrainingRecords: builder.query({
      query: ({ organizationId, page = 1, limit = 10, search, status } = {}) => ({
        url: API_ROUTES.APP_TRAINING,
        params: {
          page,
          limit,
          ...(search ? { search } : {}),
          ...(status && status !== 'all' ? { status } : {}),
        },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      providesTags: ['TrainingRecords'],
    }),

    // GET /app/competencies?page&limit&search&status -> { data: { items, compliance } }
    getAppStaffCompetencies: builder.query({
      query: ({ organizationId, page = 1, limit = 10, search, status } = {}) => ({
        url: API_ROUTES.APP_COMPETENCIES,
        params: {
          page,
          limit,
          ...(search ? { search } : {}),
          ...(status && status !== 'all' ? { status } : {}),
        },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      providesTags: ['CompetencyMatrix'],
    }),

    // POST /app/assignments/:assignmentId/evidence   (staff)
    //   body: { notes: "string", documents: [{ key, originalName, mimeType, sizeBytes }] }
    //   201 -> { message: "Evidence submitted for review",
    //            data: { _id, assignmentId, staffId, requirementId, branchId,
    //                    status: "pending", notes, reviewNotes, documents, ... } }
    submitAssignmentEvidence: builder.mutation({
      query: ({ assignmentId, organizationId, notes, documents }) => ({
        url: API_ROUTES.APP_ASSIGNMENT_EVIDENCE(assignmentId),
        method: 'POST',
        body: { notes: notes ?? '', documents: documents ?? [] },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      invalidatesTags: ['TrainingRecords', 'CompetencyMatrix', 'EvidenceRequests'],
    }),

    // GET /admin/organizations/:organizationId/evidence-requests?page&limit&keyword
    //   TODO: confirm the search param name (`keyword` assumed, as on other list APIs).
    //   response: {
    //     data: [{ _id, assignmentId, staffId, requirementId, branchId,
    //       status: "pending" | ..., notes, reviewNotes,
    //       documents: [{ key, originalName, mimeType, sizeBytes, url }],
    //       submittedAt, reviewedAt, recordId,
    //       requirement: { _id, name, type },
    //       staff: { _id, name, email, employeeCode, photoUrl } }],
    //     meta: { currentPage, totalPages, totalRecords, limit }
    //   }
    getEvidenceRequests: builder.query({
      query: ({ organizationId, page = 1, limit = 10, keyword } = {}) => {
        const trimmedKeyword = typeof keyword === 'string' ? keyword.trim() : '';
        return {
          url: API_ROUTES.ORGANIZATION_EVIDENCE_REQUESTS(organizationId),
          params: { page, limit, ...(trimmedKeyword ? { keyword: trimmedKeyword } : {}) },
          headers: organizationId ? { 'x-org-id': organizationId } : undefined,
        };
      },
      transformResponse: (res) => ({
        data: Array.isArray(res?.data) ? res.data : [],
        meta: res?.meta ?? {},
      }),
      providesTags: ['EvidenceRequests'],
    }),

    // POST /admin/organizations/:organizationId/evidence-requests/:evidenceRequestId/review
    //   accept:    { "decision": "accept", "notes"?: "string" }
    //   send back: { "decision": "sendBack", "notes"?: "Certificate is unreadable" }
    reviewEvidenceRequest: builder.mutation({
      query: ({ organizationId, evidenceRequestId, decision, notes }) => ({
        url: API_ROUTES.ORGANIZATION_EVIDENCE_REQUEST_REVIEW(organizationId, evidenceRequestId),
        method: 'POST',
        body: { decision, ...(notes ? { notes } : {}) },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      invalidatesTags: ['EvidenceRequests', 'TrainingRecords', 'CompetencyMatrix'],
    }),

    // POST /admin/organizations/:organizationId/assignments
    createAssignment: builder.mutation({
      query: ({ organizationId, data }) => ({
        url: API_ROUTES.ORGANIZATION_ASSIGNMENTS(organizationId),
        method: 'POST',
        body: data,
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      invalidatesTags: ['Assignments', 'CompetencyMatrix', 'TrainingRecords'],
    }),

    // GET /admin/assignments/:assignmentId
    getAssignment: builder.query({
      query: ({ assignmentId, organizationId }) => ({
        url: API_ROUTES.ASSIGNMENT_BY_ID(assignmentId),
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, { assignmentId }) => [
        { type: 'Assignment', id: assignmentId },
      ],
    }),

    // PATCH /admin/assignments/:assignmentId
    updateAssignment: builder.mutation({
      query: ({ assignmentId, organizationId, data }) => ({
        url: API_ROUTES.ASSIGNMENT_BY_ID(assignmentId),
        method: 'PATCH',
        body: data,
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      invalidatesTags: (result, error, { assignmentId }) => [
        { type: 'Assignment', id: assignmentId },
        'Assignments',
        'CompetencyMatrix',
        'TrainingRecords',
      ],
    }),

    // POST /admin/assignments/:assignmentId/records
    createAssignmentRecord: builder.mutation({
      query: ({ assignmentId, organizationId, data }) => ({
        url: API_ROUTES.ASSIGNMENT_RECORDS(assignmentId),
        method: 'POST',
        body: data,
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      invalidatesTags: (result, error, { assignmentId }) => [
        { type: 'Assignment', id: assignmentId },
        'Assignments',
        'CompetencyMatrix',
        'TrainingRecords',
      ],
    }),

    // GET /admin/organizations/:organizationId/training-records?keyword=&status=&page=1&limit=10
    getTrainingRecords: builder.query({
      query: ({ organizationId, keyword, status, page = 1, limit = 10, ...params } = {}) => ({
        url: API_ROUTES.ORGANIZATION_TRAINING_RECORDS(organizationId),
        params: {
          ...(keyword ? { keyword } : {}),
          ...(status && status !== 'all' ? { status } : {}),
          page,
          limit,
          ...params,
        },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      providesTags: ['TrainingRecords'],
    }),

    // GET /admin/organizations/:organizationId/competency-matrix?page=1&limit=10
    // response: { data: { columns, rows }, meta: { currentPage, totalPages, totalRecords, limit,
    //   stats: { courses: [{ requirementId, name, done, expected, percent }],
    //     departments: [{ departmentId, done, expected, percent }] } } }
    getCompetencyMatrix: builder.query({
      query: ({ organizationId, keyword, branchId, departmentId, jobTitleId, page, limit, ...params } = {}) => ({
        url: API_ROUTES.COMPETENCY_MATRIX(organizationId),
        params: {
          ...(keyword ? { keyword } : {}),
          ...(branchId && branchId !== 'all' ? { branchId } : {}),
          ...(departmentId && departmentId !== 'all' ? { departmentId } : {}),
          ...(jobTitleId && jobTitleId !== 'all' ? { jobTitleId } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...params,
        },
        headers: organizationId ? { 'x-org-id': organizationId } : undefined,
      }),
      providesTags: ['CompetencyMatrix'],
    }),
  }),
});

export const {
  useGetAppStaffTrainingRecordsQuery,
  useGetAppStaffCompetenciesQuery,
  useSubmitAssignmentEvidenceMutation,
  useGetEvidenceRequestsQuery,
  useReviewEvidenceRequestMutation,
  useCreateAssignmentMutation,
  useGetAssignmentQuery,
  useLazyGetAssignmentQuery,
  useUpdateAssignmentMutation,
  useCreateAssignmentRecordMutation,
  useGetTrainingRecordsQuery,
  useLazyGetTrainingRecordsQuery,
  useGetCompetencyMatrixQuery,
  useLazyGetCompetencyMatrixQuery,
} = assignmentsApi;