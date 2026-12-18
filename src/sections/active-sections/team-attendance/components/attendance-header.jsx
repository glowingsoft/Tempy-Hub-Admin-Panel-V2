import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { OwnerBranchFilterActions } from 'src/sections/branch/owner-branch-select';

// ----------------------------------------------------------------------

export function AttendanceHeader({ ownerDashboard, branchId, onBranchChange, onExportCSV }) {
  const pathname = usePathname();
  const managerRoot = pathname.startsWith(paths.siteManager.root)
    ? paths.siteManager.root
    : paths.lineManager.root;

  const exportButton = (
    <Button
      variant="contained"
      color="primary"
      startIcon={<Iconify icon="solar:export-bold" />}
      onClick={onExportCSV}
    >
      Export to CSV
    </Button>
  );

  return (
    <CustomBreadcrumbs
      heading="Attendance"
      links={[
        {
          name: 'Dashboard',
          href: ownerDashboard ? paths.owner.root : managerRoot,
        },
        { name: 'Attendance' },
      ]}
      action={
        ownerDashboard ? (
          <OwnerBranchFilterActions value={branchId} onChange={onBranchChange}>
            {exportButton}
          </OwnerBranchFilterActions>
        ) : (
          exportButton
        )
      }
      sx={{ mb: { xs: 3, md: 5 } }}
    />
  );
}
