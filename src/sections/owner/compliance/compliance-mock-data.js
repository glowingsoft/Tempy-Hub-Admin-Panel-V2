// ----------------------------------------------------------------------
// Owner dashboard → Compliance trackers workspace: static UI config only.
// All numbers and rows come from GET /admin/organizations/:id/dashboard/compliance-trackers
// (see organizations-api.js). Only labels, descriptions and status colours live here.
// ----------------------------------------------------------------------

// Static text for the four tracker cards; `key` matches the API's tracker keys.
export const TRACKER_CARDS = [
  {
    key: 'supervision',
    title: 'Supervision',
    description: 'Separate record, due date, outcome and completion status.',
    linkLabel: 'Open supervision tracker',
  },
  {
    key: 'appraisal',
    title: 'Appraisal',
    description: 'Annual or otherwise configured appraisal cycle, separate from supervision.',
    linkLabel: 'Open appraisal tracker',
  },
  {
    key: 'competency',
    title: 'Competencies',
    description: 'Competency checks tracked separately by competency and role.',
    linkLabel: 'Open competencies tracker',
  },
  {
    key: 'training',
    title: 'Training record',
    description: 'Course-by-course records, evidence, due dates and verification.',
    linkLabel: 'Open training tracker',
  },
];

// Status keys returned per tracker for each staff member (`label`).
export const TRACKER_STATUS = {
  inDate: { label: 'In date', color: 'success' },
  dueSoon: { label: 'Due soon', color: 'warning' },
  overdue: { label: 'Overdue', color: 'error' },
  notYetDue: { label: 'Not yet due', color: 'default' },
};

export const TRACKER_VIEW_OPTIONS = [
  { value: 'all', label: 'All four trackers' },
  { value: 'supervision', label: 'Supervision' },
  { value: 'appraisal', label: 'Appraisal' },
  { value: 'competency', label: 'Competencies' },
  { value: 'training', label: 'Training record' },
];

// Requirement setup form options (visual only; no requirements API on this screen yet).
export const REQUIREMENT_ROLES = [
  'Manager',
  'Deputy',
  'Senior care assistant',
  'Care assistant',
  'Domestic',
  'Kitchen assistant',
];

export const REQUIREMENT_DEPARTMENTS = [
  'Care assistants',
  'Senior care assistants',
  'Domestic',
  'Kitchen',
  'Management',
  'Nursing',
];
