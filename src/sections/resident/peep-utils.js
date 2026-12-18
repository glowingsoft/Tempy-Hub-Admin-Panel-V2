import { humanizeKey } from 'src/utils/change-case';
import { fDateTime } from 'src/utils/format-time';

import { getPeepLevelMeta } from 'src/sections/peep-records/mocks/data';

// ----------------------------------------------------------------------

const ANSWER_PREFIX = 'answers.';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const FIELD_LABELS = {
    peepLevel: 'PEEP level',
    mcaBestInterestNotes: 'MCA best-interest notes',
};

const isFilled = (value) =>
    value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && !value.length);

// ----------------------------------------------------------------------

/**
 * Display text for a PEEP answer value: option keys → option labels (comma-joined),
 * text answers as typed.
 *
 * @param {string|string[]} value - answer value (option key(s) or free text)
 * @param {{ type?: string, options?: Array<{ key: string, label: string }> }} question
 */
export function formatPeepAnswerText(value, { type, options } = {}) {
    const values = (Array.isArray(value) ? value : [value]).filter(isFilled);

    if (type === 'text') return values.join(', ');

    return values.map((key) => options?.find((option) => option.key === key)?.label || humanizeKey(key)).join(', ');
}

// ----------------------------------------------------------------------
// PEEP history changes: { field, from, to }. `answers.<questionKey>` values are { value, otherText }.

/** Map of PEEP questions by their `key`, used to resolve `answers.<key>` changes. */
export function mapQuestionsByKey(questions) {
    const map = new Map();
    (Array.isArray(questions) ? questions : []).forEach((question) => {
        if (question?.key) map.set(question.key, question);
    });
    return map;
}

const getAnswerQuestion = (field, questionsByKey) =>
    field.startsWith(ANSWER_PREFIX) ? questionsByKey?.get(field.slice(ANSWER_PREFIX.length)) || {} : null;

export function getPeepChangeLabel(field = '', questionsByKey) {
    const question = getAnswerQuestion(field, questionsByKey);
    if (question) return question.prompt || humanizeKey(field.slice(ANSWER_PREFIX.length));
    return FIELD_LABELS[field] || humanizeKey(field);
}

export function formatPeepChangeValue(field = '', value, questionsByKey) {
    if (!isFilled(value)) return '—';

    const question = getAnswerQuestion(field, questionsByKey);
    if (question) {
        const isObject = typeof value === 'object' && !Array.isArray(value);
        const text = formatPeepAnswerText(isObject ? value.value : value, question);
        const otherText = isObject && value.otherText ? `Other: ${value.otherText}` : '';
        return [text, otherText].filter(Boolean).join(' · ') || '—';
    }

    if (field === 'peepLevel') return getPeepLevelMeta(value).label;
    if (typeof value === 'number') return String(value);
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (Array.isArray(value)) return value.map(humanizeKey).join(', ');
    if (typeof value === 'object') return JSON.stringify(value);
    if (ISO_DATE_REGEX.test(value)) return fDateTime(value);

    // Free text (notes, routes…) is shown as typed; enum-like keys are humanized.
    return /\s/.test(value) ? value : humanizeKey(value);
}
