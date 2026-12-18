// ----------------------------------------------------------------------
// Owner dashboard → PEEPs workspace tab: MOCK DATA ONLY.
// TODO: replace with the organisation PEEP review API once it exists (needs per-resident
// peepLevel, lastReviewedAt, reviewDueAt and status in a list, scoped by organizationId
// and branchId). Every value here is illustrative and labelled "Mock data" in the UI.
// ----------------------------------------------------------------------

export const PEEP_REVIEW_STATUS = {
  inDate: { label: 'In date', color: 'success' },
  outOfDate: { label: 'Review due / out of date', color: 'error' },
};

const SITE_A = 'Willowbrook Residential Care';
const SITE_B = 'Crescent Heights Care Centre';

const row = (n, site, peepLevel, lastReviewed, reviewDue, status) => ({
  id: `r${String(n).padStart(2, '0')}`,
  resident: `Resident ${String(n).padStart(2, '0')}`,
  site,
  peepLevel,
  lastReviewed,
  reviewDue,
  status,
});

export const PEEP_REVIEW_ROWS = [
  row(1, SITE_A, 'high', '2026-10-12', '12 Nov 2026', 'outOfDate'),
  row(2, SITE_A, 'medium', '2026-10-20', '20 Nov 2026', 'outOfDate'),
  row(3, SITE_A, 'low', '2026-10-25', '25 Nov 2026', 'outOfDate'),
  row(4, SITE_A, 'medium', '2026-10-28', '28 Nov 2026', 'outOfDate'),
  row(5, SITE_A, 'high', '2026-11-01', '01 Dec 2026', 'outOfDate'),
  row(6, SITE_A, 'low', '2026-11-10', '10 Dec 2026', 'outOfDate'),
  row(7, SITE_A, 'medium', '2026-11-12', '12 Dec 2026', 'inDate'),
  row(8, SITE_A, 'low', '2026-11-14', '14 Dec 2026', 'inDate'),
  row(9, SITE_A, 'high', '2026-11-16', '16 Dec 2026', 'inDate'),
  row(10, SITE_A, 'medium', '2026-11-18', '18 Dec 2026', 'inDate'),
  row(11, SITE_A, 'low', '2026-11-20', '20 Dec 2026', 'inDate'),
  row(12, SITE_B, 'medium', '2026-11-22', '22 Dec 2026', 'inDate'),
  row(13, SITE_B, 'high', '2026-11-24', '24 Dec 2026', 'inDate'),
  row(14, SITE_B, 'low', '2026-11-26', '26 Dec 2026', 'inDate'),
  row(15, SITE_B, 'medium', '2026-11-28', '28 Dec 2026', 'inDate'),
  row(16, SITE_B, 'low', '2026-11-30', '30 Dec 2026', 'inDate'),
  row(17, SITE_B, 'medium', '2026-12-01', '01 Jan 2027', 'inDate'),
  row(18, SITE_B, 'high', '2026-12-02', '02 Jan 2027', 'inDate'),
  row(19, SITE_B, 'low', '2026-12-03', '03 Jan 2027', 'inDate'),
  row(20, SITE_B, 'medium', '2026-12-05', '05 Jan 2027', 'inDate'),
  row(21, SITE_B, 'low', '2026-12-07', '07 Jan 2027', 'inDate'),
  row(22, SITE_B, 'medium', '2026-12-09', '09 Jan 2027', 'inDate'),
];
