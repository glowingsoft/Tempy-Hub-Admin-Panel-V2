import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { filterNavByModules } from 'src/auth/permissions';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { navDataOwner } from 'src/layouts/config-nav-owner-dashboard';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------
// Owner dashboard → "All workspace areas" tab.
// One card per owner sidebar entry, built from navDataOwner and filtered with the same
// filterNavByModules rule as the sidebar, so it never shows a module the sidebar hides.
// ----------------------------------------------------------------------

// Sidebar headings that together make up Family engagement.
const FAMILY_GROUPS = ['Family engagement', 'Share with families', 'Families', 'Set up'];

// Items whose children get their own card (as in the design).
const SPLIT_CHILDREN = [paths.owner.supervision];

const DESCRIPTIONS = {
  [paths.owner.root]: 'Organisation dashboard / overview',
  [paths.owner.sites.root]: 'Care-home and site records, status and setup',
  [paths.owner.departments.root]: 'Organisation department structure',
  [paths.owner.jobTitles.root]: 'Role and job-title configuration',
  [paths.owner.staffProfiles.root]: 'Worker records and profile details',
  [paths.owner.directory.root]: 'Organisation-wide directory',
  [paths.owner.attendance.root]: 'Clock-in, presence and attendance records',
  [paths.owner.residents.root]: 'Resident records and status',
  [paths.owner.announcements.root]: 'Staff communications',
  [paths.owner.feedback]: 'Visitor comments and feedback',
  [paths.owner.rotaManagement.root]: 'Published staff rota / planned cover',
  [paths.owner.shifts.root]: 'Shift records and coverage',
  [paths.owner.shiftClaims.root]: 'Staff claims against available shifts',
  [paths.owner.kiosk]: 'Reception sign-in experience',
  [paths.owner.leaveRequests.root]: 'Request and approval workflow',
  [paths.owner.peepAndFloorPlans.root]: 'Resident evacuation records and plan views',
  [paths.owner.peepQuestions.root]: 'Assessment question configuration',
  [paths.owner.fireDrills]: 'Drill records and site follow-up',
  [paths.owner.documents.root]: 'Document storage and e-sign processes',
  [paths.owner.supervision]: 'Separate tracker and management page',
  [paths.owner.appraisal]: 'Separate tracker and management page',
  [paths.owner.teamCompliance]: 'Separate tracker and management page',
  [paths.owner.training]: 'Separate tracker and management page',
  [paths.owner.requirements]: 'Separate requirement setup and targeting',
  [paths.owner.dataUsage.root]: 'Usage and financial overview',
  [paths.owner.statistics]: 'Period and site-based reporting',
  [paths.owner.reports]: 'Operational reports and exports',
  [paths.owner.memberships.root]: 'Invite users into the organisation',
  [paths.owner.staffDashboardSettings]: 'Staff-facing dashboard configuration',
  [paths.owner.configuration]: 'Organisation-level configuration',
  [paths.owner.settings]: 'Workspace settings',
  [paths.owner.tempyConnection]: 'Connect open shifts to the Tempy staffing marketplace',
  [paths.owner.familyEngagement.overview]: 'Family engagement landing page',
  [paths.owner.familyEngagement.moderation]: 'Moderation tools',
  [paths.owner.familyEngagement.communityWall]: 'Family community posts',
  [paths.owner.familyEngagement.newsletters]: 'Newsletter creation and distribution',
  [paths.owner.familyEngagement.gazettes]: 'Family journal entries',
  [paths.owner.familyEngagement.familyGroups]: 'Family group management',
  [paths.owner.familyEngagement.memberships.root]: 'Invite family members',
  [paths.owner.messages]: 'Family communications',
  [paths.owner.familyEngagement.settings]: 'Family engagement preferences',
};

function toAreas(navData) {
  return navData.flatMap((group) => {
    const prefix = FAMILY_GROUPS.includes(group.subheader) ? 'Family Engagement · ' : '';

    return (group.items || []).flatMap((item) => {
      const entries =
        SPLIT_CHILDREN.includes(item.path) && item.children?.length ? item.children : [item];

      return entries.map((entry) => ({
        title: `${prefix}${entry.title}`,
        path: entry.path,
        description: DESCRIPTIONS[entry.path],
      }));
    });
  });
}

// ----------------------------------------------------------------------

export function OwnerWorkspaceAreas({ sx }) {
  const { user } = useSelector((state) => state.user);
  const { organizationId } = useCurrentOrganization();
  const [open, setOpen] = useState(true);

  // The cards depend on the user's module access: wait for the user and organization.
  const loading = !user || !organizationId;
  const areas = useMemo(() => toAreas(filterNavByModules(navDataOwner, user)), [user]);

  return (
    <Card sx={{ p: { xs: 2, md: 3 }, ...sx }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        alignItems="flex-start"
        justifyContent="space-between"
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="h6">Full module directory</Typography>
            <Label variant="soft" color="success">
              All current items retained
            </Label>
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Every workspace area available to you, in one place.
          </Typography>
        </Box>

        <Button
          size="small"
          variant="outlined"
          color="inherit"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? 'Collapse' : 'Expand'}
        </Button>
      </Stack>

      <Collapse in={open} unmountOnExit>
        <Box
          sx={{
            mt: 2.5,
            gap: 2,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          }}
        >
          {loading && [...Array(9)].map((_, index) => <AreaCardSkeleton key={index} />)}

          {!loading && areas.map((area) => (
            <Card
              key={`${area.title}-${area.path}`}
              variant="outlined"
              component={RouterLink}
              href={area.path}
              sx={{
                p: 2,
                minHeight: 96,
                display: 'flex',
                flexDirection: 'column',
                textDecoration: 'none',
                color: 'inherit',
                boxShadow: 'none',
                transition: (theme) => theme.transitions.create(['border-color', 'box-shadow']),
                '&:hover': { borderColor: 'primary.main', boxShadow: (theme) => theme.customShadows.z8 },
              }}
            >
              <Typography variant="subtitle2">{area.title}</Typography>
              {area.description && (
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {area.description}
                </Typography>
              )}
              <Iconify
                icon="mingcute:add-line"
                width={18}
                sx={{ mt: 'auto', alignSelf: 'flex-end', color: 'primary.main' }}
              />
            </Card>
          ))}
        </Box>
      </Collapse>
    </Card>
  );
}

// ----------------------------------------------------------------------

// Shaped like an area card: title, description line, icon at the bottom right.
function AreaCardSkeleton() {
  return (
    <Card
      variant="outlined"
      sx={{ p: 2, minHeight: 96, display: 'flex', flexDirection: 'column', boxShadow: 'none' }}
    >
      <Skeleton variant="text" width="55%" sx={{ fontSize: '0.875rem' }} />
      <Skeleton variant="text" width="80%" sx={{ fontSize: '0.75rem' }} />
      <Skeleton variant="circular" width={18} height={18} sx={{ mt: 'auto', alignSelf: 'flex-end' }} />
    </Card>
  );
}
