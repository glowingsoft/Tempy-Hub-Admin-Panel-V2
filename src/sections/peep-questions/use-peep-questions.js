import { useCallback, useMemo } from 'react';

import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import {
  useCreatePeepQuestionMutation,
  useDeletePeepQuestionMutation,
  useGetPeepQuestionsQuery,
  useUpdatePeepQuestionMutation,
} from 'src/store/Reducer/peep-questions-api';

export const QUESTION_TYPE_SINGLE = 'singleSelect';
export const QUESTION_TYPE_MULTIPLE = 'multiSelect';
export const QUESTION_TYPE_TEXT = 'text';

export const QUESTION_SELECTION_TYPES = [
  {
    value: QUESTION_TYPE_SINGLE,
    label: 'Single choice',
    description: 'Staff pick one option',
    icon: 'solar:record-circle-bold',
    color: 'info',
  },
  {
    value: QUESTION_TYPE_MULTIPLE,
    label: 'Multiple choice',
    description: 'Staff can pick more than one option',
    icon: 'solar:checklist-minimalistic-bold',
    color: 'info',
  },
  {
    value: QUESTION_TYPE_TEXT,
    label: 'Text answer',
    description: 'Staff type a written answer',
    icon: 'solar:text-field-bold',
    color: 'info',
  },
];

export const QUESTION_TYPE_META = Object.fromEntries(
  QUESTION_SELECTION_TYPES.map((type) => [type.value, type])
);

export const MIN_OPTIONS = 2;
export const MAX_TITLE_LENGTH = 200;

const DISALLOWED_OPTION_LABELS = ['yes', 'no', 'na', 'notapplicable', 'other', 'others'];

export const isDisallowedOptionLabel = (label = '') =>
  DISALLOWED_OPTION_LABELS.includes(label.toLowerCase().replace(/[^a-z]/g, ''));

const bySortOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);

export function usePeepQuestions() {
  const { organizationId } = useCurrentOrganization();

  const { data, isLoading, isFetching, isError } = useGetPeepQuestionsQuery(
    { organizationId, includeInactive: false },
    { skip: !organizationId }
  );

  const [createMutation] = useCreatePeepQuestionMutation();
  const [updateMutation, { isLoading: isUpdating }] = useUpdatePeepQuestionMutation();
  const [deleteMutation, { isLoading: isDeleting }] = useDeletePeepQuestionMutation();

  const questions = useMemo(() => (Array.isArray(data) ? [...data].sort(bySortOrder) : []), [data]);

  const getQuestionById = useCallback(
    (id) => questions.find((question) => question._id === id) || null,
    [questions]
  );

  const nextSortOrder = useMemo(
    () => questions.reduce((max, question) => Math.max(max, question.sortOrder ?? 0), 0) + 1,
    [questions]
  );

  const createQuestion = useCallback(
    (body) => createMutation({ organizationId, ...body }).unwrap(),
    [organizationId, createMutation]
  );

  const updateQuestion = useCallback(
    (peepQuestionId, body) => updateMutation({ organizationId, peepQuestionId, ...body }).unwrap(),
    [organizationId, updateMutation]
  );

  const deleteQuestion = useCallback(
    (peepQuestionId) => deleteMutation({ organizationId, peepQuestionId }).unwrap(),
    [organizationId, deleteMutation]
  );

  return {
    questions,
    isLoading,
    isFetching,
    isError,
    isUpdating,
    isDeleting,
    nextSortOrder,
    getQuestionById,
    createQuestion,
    updateQuestion,
    deleteQuestion,
  };
}
