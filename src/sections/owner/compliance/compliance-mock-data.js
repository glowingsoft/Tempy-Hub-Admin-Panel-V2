// ----------------------------------------------------------------------
// Owner dashboard → Compliance trackers workspace: MOCK DATA ONLY.
// TODO: replace with the organisation compliance API once it exists. Nothing here
// comes from the backend; every value is illustrative and labelled "Mock data" in the UI.
// ----------------------------------------------------------------------

// Rendered with the shared summary card (CourseWidgetSummary); `icon` is a navbar icon name.
export const COMPLIANCE_SUMMARY = [
  { label: 'Staff in tracker', value: 22, icon: 'ic-users', color: 'primary' },
  { label: 'Overall due-item completion', value: '78%', icon: 'ic-compliance', color: 'success' },
  { label: 'Overdue staff items', value: 17, icon: 'ic-clock', color: 'error' },
  { label: 'Not yet due', value: 31, icon: 'ic-calendar', color: 'info' },
];

export const COMPLIANCE_TRACKERS = [
  {
    key: 'supervision',
    title: 'Supervision',
    description: 'Separate record, due date, outcome and completion status.',
    value: 82,
    caption: 'Staff current in this illustrative period · configurable cadence',
    linkLabel: 'Open supervision tracker',
  },
  {
    key: 'appraisal',
    title: 'Appraisal',
    description: 'Annual or otherwise configured appraisal cycle, separate from supervision.',
    value: 74,
    caption: 'Staff current in this illustrative period',
    linkLabel: 'Open appraisal tracker',
  },
  {
    key: 'competencies',
    title: 'Competencies',
    description: 'Competency checks tracked separately by competency and role.',
    value: 88,
    caption: 'Staff current in this illustrative period',
    linkLabel: 'Open competencies tracker',
  },
  {
    key: 'training',
    title: 'Training record',
    description: 'Course-by-course records, evidence, due dates and verification.',
    value: 76,
    caption: 'Staff current in this illustrative period',
    linkLabel: 'Open training tracker',
  },
];

export const COMPLETION_BY_DEPARTMENT = [
  { label: 'Care assistants', value: 81 },
  { label: 'Senior care assistants', value: 84 },
  { label: 'Domestic', value: 72 },
  { label: 'Kitchen', value: 75 },
];

// Status keys used by the all-staff tracker table.
export const TRACKER_STATUS = {
  inDate: { label: 'In date', color: 'success' },
  dueSoon: { label: 'Due soon', color: 'warning' },
  overdue: { label: 'Overdue', color: 'error' },
  notYetDue: { label: 'Not yet due', color: 'default' },
};

export const STAFF_TRACKER_ROWS = [
  {
    id: 's01',
    name: 'Staff member 01',
    department: 'Care assistants',
    role: 'Care assistant',
    supervision: 'inDate',
    appraisal: 'dueSoon',
    competencies: 'inDate',
    training: 'overdue',
    individual: 75,
  },
  {
    id: 's02',
    name: 'Staff member 02',
    department: 'Care assistants',
    role: 'Care assistant',
    supervision: 'overdue',
    appraisal: 'inDate',
    competencies: 'inDate',
    training: 'dueSoon',
    individual: 75,
  },
  {
    id: 's03',
    name: 'Staff member 03',
    department: 'Senior care assistants',
    role: 'Senior care assistant',
    supervision: 'inDate',
    appraisal: 'inDate',
    competencies: 'dueSoon',
    training: 'inDate',
    individual: 100,
  },
  {
    id: 's04',
    name: 'Staff member 04',
    department: 'Domestic',
    role: 'Domestic',
    supervision: 'dueSoon',
    appraisal: 'notYetDue',
    competencies: 'inDate',
    training: 'overdue',
    individual: 67,
  },
  {
    id: 's05',
    name: 'Staff member 05',
    department: 'Kitchen',
    role: 'Kitchen assistant',
    supervision: 'inDate',
    appraisal: 'inDate',
    competencies: 'notYetDue',
    training: 'inDate',
    individual: 100,
  },
  {
    id: 's06',
    name: 'Staff member 06',
    department: 'Care assistants',
    role: 'Care assistant',
    supervision: 'overdue',
    appraisal: 'dueSoon',
    competencies: 'inDate',
    training: 'overdue',
    individual: 50,
  },
  {
    id: 's07',
    name: 'Staff member 07',
    department: 'Senior care assistants',
    role: 'Senior care assistant',
    supervision: 'inDate',
    appraisal: 'notYetDue',
    competencies: 'inDate',
    training: 'inDate',
    individual: 100,
  },
  {
    id: 's08',
    name: 'Staff member 08',
    department: 'Domestic',
    role: 'Domestic',
    supervision: 'inDate',
    appraisal: 'dueSoon',
    competencies: 'overdue',
    training: 'dueSoon',
    individual: 75,
  },
];

export const TRACKER_VIEW_OPTIONS = [
  { value: 'all', label: 'All four trackers' },
  { value: 'supervision', label: 'Supervision' },
  { value: 'appraisal', label: 'Appraisal' },
  { value: 'competencies', label: 'Competencies' },
  { value: 'training', label: 'Training record' },
];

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
