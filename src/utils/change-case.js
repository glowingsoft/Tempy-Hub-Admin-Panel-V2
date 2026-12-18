// ----------------------------------------------------------------------

export function paramCase(str) {
  return str
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

// ----------------------------------------------------------------------

export function snakeCase(str) {
  return str
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

// ----------------------------------------------------------------------

export function sentenceCase(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

// ----------------------------------------------------------------------

// 'carerSupervision' / 'evac_mat' → 'Carer Supervision' / 'Evac mat'; 'n/a' → 'N/A'.
export function humanizeKey(value) {
  if (value === null || value === undefined || value === '') return '';
  if (/^n[\s_/-]?a$/i.test(String(value))) return 'N/A';
  const text = String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim();
  return sentenceCase(text);
}
