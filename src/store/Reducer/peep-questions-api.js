import { createApi } from '@reduxjs/toolkit/query/react';

import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';



const orgHeaders = (organizationId) =>
  organizationId ? { 'x-org-id': organizationId } : undefined;

const questionsTag = (organizationId) => ({
  type: 'PeepQuestions',
  id: organizationId || 'LIST',
});

export const peepQuestionsApi = createApi({
  reducerPath: 'peepQuestionsApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['PeepQuestions'],
  endpoints: (builder) => ({
    getPeepQuestions: builder.query({
      query: ({ organizationId, includeInactive = false } = {}) => ({
        url: API_ROUTES.ORGANIZATION_PEEP_QUESTIONS(organizationId),
        method: 'GET',
        headers: orgHeaders(organizationId),
        params: { includeInactive },
      }),
      transformResponse: (res) => res?.data ?? [],
      providesTags: (result, error, { organizationId } = {}) => [questionsTag(organizationId)],
    }),

    createPeepQuestion: builder.mutation({
      query: ({ organizationId, ...body } = {}) => ({
        url: API_ROUTES.ORGANIZATION_PEEP_QUESTIONS(organizationId),
        method: 'POST',
        headers: orgHeaders(organizationId),
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { organizationId } = {}) => [questionsTag(organizationId)],
    }),

    updatePeepQuestion: builder.mutation({
      query: ({ organizationId, peepQuestionId, ...body } = {}) => ({
        url: API_ROUTES.ORGANIZATION_PEEP_QUESTION_BY_ID(organizationId, peepQuestionId),
        method: 'PATCH',
        headers: orgHeaders(organizationId),
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { organizationId } = {}) => [questionsTag(organizationId)],
    }),

    deletePeepQuestion: builder.mutation({
      query: ({ organizationId, peepQuestionId } = {}) => ({
        url: API_ROUTES.ORGANIZATION_PEEP_QUESTION_BY_ID(organizationId, peepQuestionId),
        method: 'DELETE',
        headers: orgHeaders(organizationId),
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: (result, error, { organizationId } = {}) => [questionsTag(organizationId)],
    }),
  }),
});

export const {
  useGetPeepQuestionsQuery,
  useLazyGetPeepQuestionsQuery,
  useCreatePeepQuestionMutation,
  useUpdatePeepQuestionMutation,
  useDeletePeepQuestionMutation,
} = peepQuestionsApi;
