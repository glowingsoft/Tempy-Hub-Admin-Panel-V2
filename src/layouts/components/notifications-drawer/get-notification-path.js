import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------
// Page opened when a notification is clicked, by role and `objectType`.
//
// A function target opens that record and receives `objectId`; a string opens a list page.
// A type missing from a role's map has no page for that role.
//
// For `supervision`, `appraisal` and `requirement` (due reminders) `objectId` is the StaffProfile,
// not the record, so they open the list. Booked ones are `supervisionRecord` / `appraisalRecord`.
// ----------------------------------------------------------------------

const conversationPath = (messagesPath) => (id) => `${messagesPath}?id=${id}`;

// Same keys under `paths.owner`, `paths.siteManager` and `paths.lineManager`.
const getManagerPaths = (root) => ({
  shift: root.shifts.detail,
  shiftClaim: root.shiftClaims.detail,
  supervisionRecord: root.supervisionDetail,
  appraisalRecord: root.appraisalDetail,
  supervision: root.supervision,
  appraisal: root.appraisal,
  requirement: root.teamCompliance,
  requirementAssignment: root.teamComplianceDetail,
  requirementEvidenceRequest: root.trainingEvidence,
  document: root.documents.detail,
  evacuation: root.fireDrills,
  VisitorSurveyResponse: root.feedbackDetail,
  familyInvitation: root.familyEngagement.memberships.invitations.detail,
  familyMember: root.familyEngagement.memberships.members.detail,
  familyUpload: root.familyEngagement.moderation,
  familyPost: root.familyEngagement.communityWall,
  familyGazette: root.familyEngagement.gazettes,
  familyGazetteIssue: root.familyEngagement.gazettes,
  familyNewsletter: root.familyEngagement.newsletters,
  conversation: conversationPath(root.messages),
});

// PEEP ZIP export ready: objectId is the exportId; the PEEP page reopens its download dialog.
// (Owner and site manager only: line managers have no PEEP & Floor Plans page.)
const peepExportPath = (root) => (id) => `${root.peepAndFloorPlans.root}?exportId=${encodeURIComponent(id)}`;

const OWNER_PATHS = {
  ...getManagerPaths(paths.owner),
  leaveRequest: paths.owner.leaveRequests.detail,
  attendanceDay: paths.owner.attendance.root,
  staffInvitation: paths.owner.memberships.invitations.detail,
  visitorAccountInvitation: paths.owner.directory.appAccounts,
  familyVisit: paths.owner.directory.visitorInvitation,
  announcement: paths.owner.announcements.detail,
  kiosk: paths.owner.kioskDetail,
  resident: paths.owner.residents.detail,
  branch: paths.owner.sites.detail,
  peepExport: peepExportPath(paths.owner),
};

const SITE_MANAGER_PATHS = {
  ...getManagerPaths(paths.siteManager),
  leaveRequest: paths.siteManager.leaveRequests.detail,
  attendanceDay: paths.siteManager.teamAttendance,
  staffInvitation: paths.siteManager.invitaions.root,
  visitorAccountInvitation: paths.siteManager.directory.appAccounts,
  familyVisit: paths.siteManager.directory.visitorInvitation,
  announcement: paths.siteManager.announcements.detail,
  kiosk: paths.siteManager.kioskDetail,
  resident: paths.siteManager.residents.detail,
  peepExport: peepExportPath(paths.siteManager),
};

const LINE_MANAGER_PATHS = {
  ...getManagerPaths(paths.lineManager),
  leaveRequest: paths.lineManager.leaveApproval.detail,
  attendanceDay: paths.lineManager.teamAttendance,
  resident: paths.lineManager.residentsDetail,
};

const STAFF_PATHS = {
  shift: paths.staff.shifts,
  shiftClaim: paths.staff.shiftClaims,
  leaveRequest: paths.staff.leaveRequests,
  supervisionRecord: paths.staff.supervisionDetail,
  appraisalRecord: paths.staff.appraisalDetail,
  supervision: paths.staff.supervision,
  appraisal: paths.staff.appraisal,
  requirement: paths.staff.competencies,
  requirementAssignment: paths.staff.competencies,
  requirementEvidenceRequest: paths.staff.training,
  attendanceDay: paths.staff.attendance,
  // The staff document detail page still reads mock data, so open the list.
  document: paths.staff.documents.root,
  announcement: paths.staff.announcementDetail,
  resident: paths.staff.familyEngagement.myResidentDetail,
  evacuation: paths.staff.fireDrills,
  familyUpload: paths.staff.familyEngagement.photoUploads,
  familyPost: paths.staff.familyEngagement.communityWall,
  familyGazette: paths.staff.familyEngagement.gazettes,
  familyGazetteIssue: paths.staff.familyEngagement.gazettes,
};

// Keyed by `user.permission`, as in src/auth/utils/get-dashboard-path.js.
const PATHS_BY_PERMISSION = {
  2: SITE_MANAGER_PATHS,
  3: LINE_MANAGER_PATHS,
  4: OWNER_PATHS,
  5: STAFF_PATHS,
};

// Notification `type`s whose `objectType` has no page of its own: they open this objectType's page.
const PATH_BY_TYPE = {
  // Attendance time changes and roster requests: the role's attendance page.
  attendanceChangePending: 'attendanceDay',
  attendanceChangeUpdate: 'attendanceDay',
  rosterRequestPending: 'attendanceDay',
};

// Returns null when the user's role has no page for this notification.
export function getNotificationPath(notification, user) {
  const { objectType, objectId, type } = notification ?? {};
  const rolePaths = PATHS_BY_PERMISSION[user?.permission];
  const target = rolePaths?.[objectType] ?? rolePaths?.[PATH_BY_TYPE[type]];

  if (typeof target === 'function') {
    return objectId ? target(encodeURIComponent(objectId)) : null;
  }

  return target ?? null;
}
