import { useCallback, useRef, useState } from 'react';

import { toast } from 'src/components/snackbar';
import { useLazyGetResidentPeepPdfQuery } from 'src/store/Reducer/residents-api';
import { humanizeKey } from 'src/utils/change-case';
import { downloadBlob } from 'src/utils/export-helper';
import { fDateTime } from 'src/utils/format-time';

import { getPeepLevelMeta } from 'src/sections/peep-records/mocks/data';

// ----------------------------------------------------------------------

const PEEP_PDF_ERRORS = {
    peep_record_not_found: 'This resident has no PEEP record yet.',
};

export function useResidentPeepPdfDownload(organizationId) {
    const [getPeepPdf] = useLazyGetResidentPeepPdfQuery();
    const [downloadingId, setDownloadingId] = useState(null);
    const busyRef = useRef(false);

    const downloadPeepPdf = useCallback(
        async (resident) => {
            const residentId = resident?._id || resident?.id;
            if (!residentId || !organizationId || busyRef.current) return;

            busyRef.current = true;
            setDownloadingId(residentId);
            try {
                const result = await getPeepPdf({ organizationId, residentId }).unwrap();
                if (!(result?.blob instanceof Blob)) {
                    // The server answered with JSON instead of a file: surface its error code/message.
                    throw Object.assign(new Error('Unable to download PEEP PDF'), { data: result });
                }

                const fallbackName = `${String(resident?.name || 'Resident').trim().replace(/\s+/g, '_')}_PEEP.pdf`;
                downloadBlob(result.blob, result.filename || fallbackName);
                toast.success(`PEEP PDF downloaded${resident?.name ? ` for ${resident.name}` : ''}`);
            } catch (error) {
                // Cancelled in the browser by RTK Query (not a server failure): nothing to report.
                if (error?.name === 'ConditionError' || error?.name === 'AbortError') return;
                const data = error?.data || {};
                const code = data.error || data.code || data.errorCode;
                toast.error(PEEP_PDF_ERRORS[code] || data.message || error?.message || 'Unable to download PEEP PDF');
            } finally {
                busyRef.current = false;
                setDownloadingId(null);
            }
        },
        [getPeepPdf, organizationId]
    );

    return { downloadPeepPdf, downloadingId };
}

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
