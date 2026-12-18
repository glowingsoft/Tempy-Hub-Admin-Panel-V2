import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';

import { useCanManage } from 'src/auth/hooks';
import { ModuleSlug } from 'src/auth/permissions';
import { paths } from 'src/routes/paths';
import { useParams, useRouter } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';

import { DashboardContent } from 'src/layouts/dashboard';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';
import { Iconify } from 'src/components/iconify';

import { mockBranches } from 'src/sections/branch/mocks/data';
import { getOwnerOrganizationId } from 'src/sections/branch/utils';
import { ALL_BRANCHES_VALUE } from 'src/sections/branch/owner-branch-select';
import { getAssignedBranch } from 'src/sections/org-rollup/utils';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';

import { createMockFloor } from '../mocks/data';
import { FloorCreateModal } from '../floor-create-modal';
import { FloorPlanTableCard } from '../floor-plan-table-card';

// ----------------------------------------------------------------------

const mapBranchOption = (item) => ({
    value: item._id,
    label: item.name,
});

const EXTRA_BRANCH_OPTIONS = [{ value: ALL_BRANCHES_VALUE, label: 'All sites' }];

export function FloorPlanListView({ ownerDashboard = true }) {
    const canManagePeep = useCanManage(ModuleSlug.PEEP_FLOOR_PLAN);
    const router = useRouter();

    const { user } = useSelector((state) => state.user);
    const { organizationId: currentOrgId, user: currentUser } = useCurrentOrganization();
    const organizationId = currentOrgId || getOwnerOrganizationId(user);
    const assignedBranch = getAssignedBranch(currentUser || user);
    const assignedBranchId = assignedBranch?.id;

    const base = ownerDashboard ? paths.owner : paths.siteManager;

    const { siteId } = useParams();

    const filters = useSetState({
        branchId: ownerDashboard ? (siteId || ALL_BRANCHES_VALUE) : (assignedBranchId || siteId || ''),
    });

    useEffect(() => {
        if (ownerDashboard) {
            filters.setState({ branchId: siteId || ALL_BRANCHES_VALUE });
        } else if (assignedBranchId) {
            filters.setState({ branchId: assignedBranchId });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [siteId, ownerDashboard, assignedBranchId]);

    const [reloadKey, setReloadKey] = useState(0);
    const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

    const createOpen = useBoolean();

    // Query branches for organization (only needed for owner dashboard site selector)
    const { data: branchesData } = useGetBranchesQuery(
        { organizationId, page: 1, limit: 100 },
        { skip: !organizationId || !ownerDashboard }
    );

    const branchList = useMemo(() => {
        if (!ownerDashboard) return [];
        if (Array.isArray(branchesData?.data)) {
            return branchesData.data;
        }
        return mockBranches.filter((branch) => !organizationId || branch.organizationId === organizationId);
    }, [branchesData, organizationId, ownerDashboard]);

    const selectedBranchOption = useMemo(() => {
        const currentId = filters.state.branchId;
        if (!currentId || currentId === ALL_BRANCHES_VALUE) {
            return { value: ALL_BRANCHES_VALUE, label: 'All sites' };
        }
        const found = branchList.find((b) => b._id === currentId);
        return found ? { value: found._id, label: found.name } : { value: currentId, label: 'Selected site' };
    }, [filters.state.branchId, branchList]);

    const currentSite = useMemo(() => {
        if (!ownerDashboard) {
            return assignedBranchId
                ? { _id: assignedBranchId, name: assignedBranch?.name || 'My Site' }
                : null;
        }
        return siteId ? branchList.find((branch) => branch._id === siteId) : null;
    }, [ownerDashboard, assignedBranchId, assignedBranch?.name, siteId, branchList]);

    const queryBranchId = ownerDashboard
        ? filters.state.branchId !== ALL_BRANCHES_VALUE
            ? filters.state.branchId
            : ''
        : (assignedBranchId || '');

    // --- Handlers --------------------------------------------------------

    const handleBranchChange = useCallback(
        (option) => {
            const nextId = option?.value || ALL_BRANCHES_VALUE;
            filters.setState({ branchId: nextId });

            if (nextId && nextId !== ALL_BRANCHES_VALUE) {
                router.push(base.peepAndFloorPlans.floorPlans.bySite(nextId));
            } else {
                router.push(base.peepAndFloorPlans.floorPlans.root);
            }
        },
        [filters, router, base]
    );

    // Bumping reloadKey makes the table re-read mock floors and go back to page 1.
    const handleCreateSuccess = useCallback(
        (payload) => {
            createMockFloor(payload);
            refresh();
        },
        [refresh]
    );

    return (
        <DashboardContent>
            <CustomBreadcrumbs
                heading="Floor Plans"
                links={[
                    { name: 'Dashboard', href: base.root },
                    { name: 'PEEP & Floor Plans', href: base.peepAndFloorPlans.root },
                    ...(currentSite ? [{ name: currentSite.name, href: base.peepAndFloorPlans.site(currentSite._id) }] : []),
                    { name: 'Floor Plans' },
                ]}
                action={
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1.5}
                        alignItems={{ xs: 'stretch', sm: 'center' }}
                    >
                        {ownerDashboard && (
                            <InfiniteAutocomplete
                                value={selectedBranchOption}
                                onChange={handleBranchChange}
                                useQuery={useGetBranchesQuery}
                                queryArgs={{ organizationId }}
                                mapOption={mapBranchOption}
                                extraOptions={EXTRA_BRANCH_OPTIONS}
                                label="Site"
                                placeholder="Search site..."
                                disabled={!organizationId}
                                size="small"
                                sx={{ minWidth: { xs: 1, sm: 260 } }}
                                textFieldProps={{
                                    InputProps: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Iconify
                                                    icon="solar:buildings-2-bold-duotone"
                                                    width={20}
                                                    sx={{ color: 'text.disabled' }}
                                                />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        )}
                        {canManagePeep && (
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={createOpen.onTrue}
                                startIcon={<Iconify icon="mingcute:add-line" />}
                            >
                                Add Floor
                            </Button>
                        )}
                    </Stack>
                }
                sx={{ mb: { xs: 3, md: 5 } }}
            />

            <FloorPlanTableCard
                ownerDashboard={ownerDashboard}
                organizationId={organizationId}
                branchId={queryBranchId}
                canManage={canManagePeep}
                reloadKey={reloadKey}
            />

            <FloorCreateModal
                open={createOpen.value}
                onClose={createOpen.onFalse}
                siteOptions={
                    !ownerDashboard && assignedBranchId
                        ? [{ value: assignedBranchId, label: assignedBranch?.name || 'My Site' }]
                        : branchList.map((branch) => ({ value: branch._id, label: branch.name }))
                }
                defaultBranchId={!ownerDashboard ? (assignedBranchId || '') : (siteId || '')}
                ownerDashboard={ownerDashboard}
                onSuccess={handleCreateSuccess}
            />
        </DashboardContent>
    );
}