import { ModuleSlug } from 'src/auth/permissions';
import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

export const icon = (name) => <SvgColor src={`${CONFIG.site.basePath}/assets/icons/navbar/${name}.svg`} />;

// const icon = (name) => (
//   <Iconify icon={name} />
// );

const ICONS = {
  job: icon('ic-job'),
  blog: icon('ic-blog'),
  chat: icon('ic-chat'),
  mail: icon('ic-mail'),
  user: icon('ic-user'),
  file: icon('ic-file'),
  lock: icon('ic-lock'),
  tour: icon('ic-tour'),
  order: icon('ic-order'),
  label: icon('ic-label'),
  blank: icon('ic-blank'),
  kanban: icon('ic-kanban'),
  folder: icon('ic-folder'),
  course: icon('ic-course'),
  banking: icon('ic-banking'),
  booking: icon('ic-booking'),
  invoice: icon('ic-invoice'),
  product: icon('ic-product'),
  calendar: icon('ic-calendar'),
  disabled: icon('ic-disabled'),
  external: icon('ic-external'),
  menuItem: icon('ic-menu-item'),
  ecommerce: icon('ic-ecommerce'),
  analytics: icon('ic-analytics'),
  dashboard: icon('ic-dashboard'),
  parameter: icon('ic-parameter'),
  directory: icon('ic-users'),
  settings: icon('ic-settings'),
  reports: icon('ic-reports'),
  rota: icon('ic-rota'),
  invitations: icon('ic-invitations'),
  plan: icon('ic-plan'),
  document: icon('ic-document'),
  feedback: icon('ic-feedback'),
  pendingApproval: icon('ic-check'),
  compliance: icon('ic-compliance'),
  supervision: icon('ic-users'),
  calendar: icon('ic-calendar'),
};

// ----------------------------------------------------------------------

export const navDataSiteManager = [
  /**
   * Overview
   */
  {
    subheader: 'Overview',
    items: [{ title: 'Dashboard', path: paths.siteManager.root, icon: ICONS.dashboard }],
  },
  /**
   * Organisation
   */
  {
    subheader: 'Organisation',
    items: [
      { title: 'Job Titles', path: paths.siteManager.jobTitles.root, icon: ICONS.label },
      { title: 'General Directory', path: paths.siteManager.directory.root, icon: ICONS.directory },
    ],
  },
  /**
   * People & daily operations
   */
  {
    subheader: 'People & daily operations',
    items: [
      { title: 'Team Attendance', path: paths.siteManager.teamAttendance, icon: ICONS.invitations, moduleSlug: ModuleSlug.SIGN_IN_ATTENDANCE },
      { title: 'Residents', path: paths.siteManager.residents.root, icon: ICONS.user, moduleSlug: ModuleSlug.RESIDENTS },
      { title: 'Announcements', path: paths.siteManager.announcements.root, icon: ICONS.blog },
      { title: 'Visitor Feedback', path: paths.siteManager.feedback, icon: ICONS.feedback },
      { title: 'Rota', path: paths.siteManager.rota, icon: ICONS.rota, moduleSlug: ModuleSlug.ROTA_SCHEDULING },
      { title: 'Shifts', path: paths.siteManager.shifts.root, icon: ICONS.calendar, moduleSlug: ModuleSlug.ROTA_SCHEDULING },
      { title: 'Shift Claims', path: paths.siteManager.shiftClaims.root, icon: ICONS.pendingApproval, moduleSlug: ModuleSlug.ROTA_SCHEDULING },
      {
        title: "Kiosks",
        path: paths.siteManager.kiosk,
        icon: ICONS.course,
        moduleSlugs: [ModuleSlug.SIGN_IN_ATTENDANCE, ModuleSlug.FIRE_DRILL_EVACUATION],
      },
      { title: 'Leave Requests', path: paths.siteManager.leaveRequests.root, icon: ICONS.calendar, moduleSlug: ModuleSlug.LEAVE },
    ],
  },
  /**
   * Safety & workforce development
   */
  {
    subheader: 'Safety & workforce development',
    items: [
      { title: 'PEEP & Floor Plan', path: paths.siteManager.PEEPandFloorPlan, icon: ICONS.plan, moduleSlug: ModuleSlug.PEEP_FLOOR_PLAN },
      { title: 'Fire Drills', path: paths.siteManager.fireDrills, icon: ICONS.compliance, moduleSlug: ModuleSlug.FIRE_DRILL_EVACUATION },
      { title: 'Documents', path: paths.siteManager.documents.root, icon: ICONS.document, moduleSlug: ModuleSlug.DOCUMENTS_ESIGN },
      {
        title: 'Supervision & Appraisal',
        path: paths.siteManager.supervision,
        activePaths: [
          paths.siteManager.supervision,
          paths.siteManager.appraisal,
          paths.siteManager.teamCompliance,
          paths.siteManager.training,
          paths.siteManager.requirements,
        ],
        icon: ICONS.supervision,
        moduleSlug: ModuleSlug.COMPETENCY_SUPERVISION_APPRAISAL,
        children: [
          { title: 'Supervision', path: paths.siteManager.supervision },
          { title: 'Appraisal', path: paths.siteManager.appraisal },
          { title: 'Competencies', path: paths.siteManager.teamCompliance },
          { title: 'Training Record', path: paths.siteManager.training },
          { title: 'Requirements', path: paths.siteManager.requirements },
        ],
      },
    ],
  },
  /**
   * Money & reporting
   */
  {
    subheader: 'Money & reporting',
    items: [
      { title: 'Statistics', path: paths.siteManager.statistics, icon: ICONS.analytics },
      { title: 'Reports', path: paths.siteManager.reports, icon: ICONS.reports },
    ],
  },
  /**
   * Workspace administration
   */
  {
    subheader: 'Workspace administration',
    items: [
      { title: 'Invitations', path: paths.siteManager.invitaions.root, icon: ICONS.invitations },
      { title: 'Configuration', path: paths.siteManager.configuration, icon: ICONS.settings },
    ],
  },
  /**
   * Family Engagement
   */
  {
    subheader: 'Family engagement',
    items: [
      { title: 'Overview', path: paths.siteManager.familyEngagement.overview, icon: ICONS.directory, moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT },
      { title: 'Approvals', path: paths.siteManager.familyEngagement.moderation, icon: ICONS.pendingApproval, moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT },
    ],
  },
  {
    subheader: 'Share with families',
    items: [
      { title: 'Community Wall', path: paths.siteManager.familyEngagement.communityWall, icon: ICONS.blog, moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT },
      { title: 'Newsletters', path: paths.siteManager.familyEngagement.newsletters, icon: ICONS.mail, moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT },
      { title: 'Family Journal', path: paths.siteManager.familyEngagement.gazettes, icon: ICONS.document, moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT },
    ],
  },
  {
    subheader: 'Families',
    items: [
      { title: 'Family Groups', path: paths.siteManager.familyEngagement.familyGroups, icon: ICONS.user, moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT },
      {
        title: 'Family Invite',
        path: paths.siteManager.familyEngagement.memberships.root,
        icon: ICONS.invitations,
        moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT,
        children: [
          { title: 'Invitations', path: paths.siteManager.familyEngagement.memberships.invitations.root },
          { title: 'Members', path: paths.siteManager.familyEngagement.memberships.members.root },
        ],
      },
      { title: 'Messages', path: paths.siteManager.messages, icon: ICONS.chat, moduleSlug: ModuleSlug.FAMILY_ENGAGEMENT },
    ],
  },
];
