import { useCallback, useEffect, useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';

import { useDebounce } from 'src/hooks/use-debounce';
import { useSetState } from 'src/hooks/use-set-state';

import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import { StatusTabsFilterWrapper } from 'src/components/generic-table/tabs-filter-wrapper';
import { Scrollbar } from 'src/components/scrollbar';
import { toast } from 'src/components/snackbar';
import { TableBodySkeleton, TableHeadCustom, TableNoData, TablePaginationCustom, useTable } from 'src/components/table';

import {
    useGetFloorPlansQuery,
    useUpdateFloorPlanMutation,
} from 'src/store/Reducer/floor-plans-api';
import { useUploadFileMutation } from 'src/store/Reducer/upload-api';
import { getListStatusTabCount } from 'src/utils/table-utils';
import { UploadFloorPlanDialog } from 'src/sections/active-sections/peen-floor-plan/upload-floor-plan-dialog';
import { setFloorPlanFile } from 'src/sections/active-sections/peen-floor-plan/mocks/data';

import { FLOOR_STATUS_OPTIONS, mockFloors, uploadMockFloorPlan } from './mocks/data';
import { FloorPlanTableRow } from './floor-plan-table-row';

// ----------------------------------------------------------------------

const STATUS_OPTIONS = [{ value: 'all', label: 'All', color: 'default' }, ...FLOOR_STATUS_OPTIONS];
const STATUS_FILTER_FIELD = createFilterField.status({ options: STATUS_OPTIONS, showCounts: true });

const TABLE_HEAD = [
    { id: 'sr', label: 'Sr#', width: 60 },
    { id: 'name', label: 'Floor', minWidth: 160 },
    { id: 'branch', label: 'Site', minWidth: 140 },
    { id: 'status', label: 'Status', width: 130 },
    { id: 'version', label: 'Version', width: 90, align: 'center' },
    { id: 'pinsCount', label: 'Pins', width: 80, align: 'center' },
    { id: 'uploadedAt', label: 'Uploaded At', width: 170 },
    { id: 'actions', label: 'Actions', width: 140, align: 'center' },
];

const BASE_FILTER_FIELDS = [
    createFilterField.search({ placeholder: 'Search floors or sites...' }),
];

/**
 * Floor plans table (status tabs, search, rows, pagination, upload dialog).
 * Shared by the Floor Plans list page and the PEEP site detail page.
 *
 * @param {string} organizationId - required; every floor-plan call is org-scoped
 * @param {string} branchId - '' lists all sites the org can see
 * @param {number} reloadKey - bump to reload mock data and reset to page 1 (e.g. after a floor is created)
 * @param {Function} onExportFloor - optional; shows a "Download floor ZIP" action on floors with a plan
 * @param {string} exportingFloorId - floor whose ZIP export is being started (button loading state)
 * @param {Set} exportDisabledFloorIds - floors the backend said have nothing to download (icon disabled)
 * @param {string} siteZipStatus - the site ZIP's status; floors with no state of their own show it
 * @param {object} trackedExport - { floorPlanId, status } of the floor ZIP being tracked (its icon shows the state)
 */
export function FloorPlanTableCard({
    ownerDashboard = true,
    organizationId,
    branchId = '',
    canManage = false,
    reloadKey = 0,
    onExportFloor,
    exportingFloorId = null,
    exportDisabledFloorIds = null,
    trackedExport = null,
    siteZipStatus = null,
    sx,
}) {
    const table = useTable({ defaultOrderBy: 'name', defaultDense: true });

    const filters = useSetState({ search: '', status: 'all' });
    const keyword = useDebounce(filters.state.search, 300);

    const [localReloadKey, setLocalReloadKey] = useState(0);
    const refresh = useCallback(() => setLocalReloadKey((key) => key + 1), []);

    useEffect(() => {
        table.onResetPage();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [branchId, reloadKey]);

    const [uploadTarget, setUploadTarget] = useState(null);
    const [uploadFile] = useUploadFileMutation();
    const [updateFloorPlan] = useUpdateFloorPlanMutation();

    // --- Query floor plans from API -----------------------------------------
    const { data: apiData, isLoading, isFetching } = useGetFloorPlansQuery(
        {
            organizationId,
            page: table.page + 1,
            limit: table.rowsPerPage,
            branchId,
            status: filters.state.status !== 'all' ? filters.state.status : '',
            keyword: keyword || '',
        },
        { skip: !organizationId || (!ownerDashboard && !branchId) }
    );

    // Fallback to mock data if API is not available
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const allMockFloors = useMemo(() => mockFloors, [reloadKey, localReloadKey]);

    const filteredMockFloors = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return allMockFloors.filter((floor) => {
            const matchesStatus = filters.state.status === 'all' || floor.status === filters.state.status;
            const matchesSite = !branchId || floor.branchId === branchId;
            const matchesSearch =
                !search ||
                floor.name.toLowerCase().includes(search) ||
                floor.branch?.toLowerCase().includes(search);

            return matchesStatus && matchesSite && matchesSearch;
        });
    }, [allMockFloors, filters.state.status, branchId, keyword]);

    const paginatedMockFloors = useMemo(() => {
        const start = table.page * table.rowsPerPage;
        return filteredMockFloors.slice(start, start + table.rowsPerPage);
    }, [filteredMockFloors, table.page, table.rowsPerPage]);

    const filteredApiFloors = useMemo(() => {
        if (!apiData || !Array.isArray(apiData.data)) return null;
        return apiData.data.map((f) => ({
            ...f,
            id: f._id || f.id,
            name: f.name || f.floorName || (f.floorNumber !== undefined ? `Floor ${f.floorNumber}` : 'Floor Plan'),
            branchId: typeof f.branch === 'object' ? f.branch?._id : (f.branchId || f.branch),
            branch: typeof f.branch === 'object' ? f.branch?.name : (f.branchName || f.branch || '—'),
            status: f.status || (f.fileUrl || f.imageUrl || f.pdfUrl ? 'uploaded' : 'pending'),
            version: f.version ?? 1,
            pinsCount: f.pinsCount ?? f.pins?.length ?? 0,
            uploadedAt: f.uploadedAt || f.createdAt || null,
        }));
    }, [apiData]);

    const records = filteredApiFloors ?? paginatedMockFloors;
    const totalCount = apiData
        ? (apiData?.meta?.totalRecords ?? apiData?.meta?.total ?? filteredApiFloors?.length ?? 0)
        : filteredMockFloors.length;

    const getStatusCount = useCallback(
        (status) => {
            if (apiData) {
                return getListStatusTabCount(apiData?.meta?.counts, status, totalCount);
            }
            return status === 'all'
                ? allMockFloors.length
                : allMockFloors.filter((floor) => floor.status === status).length;
        },
        [apiData, totalCount, allMockFloors]
    );

    const notFound = !isLoading && !records.length;

    // --- Handlers --------------------------------------------------------

    const handleFilterChange = useCallback(
        (key, value) => {
            table.onResetPage();
            filters.setState({ [key]: value });
        },
        [filters, table]
    );

    const handleSearchChange = useCallback(
        (event) => {
            table.onResetPage();
            filters.setState({ search: event.target.value });
        },
        [filters, table]
    );

    const handleUploadSubmit = useCallback(
        async (file) => {
            if (!uploadTarget) return;

            const floorPlanId = uploadTarget._id || uploadTarget.id;
            const isApiFloorPlan = apiData?.data?.some(
                (floorPlan) => String(floorPlan._id || floorPlan.id) === String(floorPlanId)
            );

            if (isApiFloorPlan) {
                try {
                    if (!organizationId || !floorPlanId) {
                        throw new Error('Organization or floor plan context is unavailable.');
                    }

                    console.log(
                        `[Floor plan upload] Edit floor — sending to /upload/s3: ${file.name} | type: ${file.type} | size: ${((file.size || 0) / (1024 * 1024)).toFixed(2)} MB`
                    );
                    const uploadResult = await uploadFile(file).unwrap();
                    const fileKey = uploadResult?.key;
                    if (!fileKey) {
                        throw new Error('The file upload did not return an S3 object key.');
                    }

                    await updateFloorPlan({
                        floorPlanId,
                        organizationId,
                        name: uploadTarget.name,
                        imageUrl: fileKey,
                        pdfUrl: '',
                    }).unwrap();

                    toast.success('Floor plan updated successfully!');
                    setUploadTarget(null);
                    return;
                } catch (error) {
                    toast.error(
                        error?.data?.message ||
                            error?.message ||
                            'Unable to update the floor plan.'
                    );
                    throw error;
                }
            }

            const imagePreview = { imageUrl: URL.createObjectURL(file) };
            uploadMockFloorPlan(uploadTarget.id, file, imagePreview);
            setFloorPlanFile(file, imagePreview);
            refresh();
            toast.success('Floor plan uploaded successfully!');
        },
        [apiData, organizationId, refresh, updateFloorPlan, uploadFile, uploadTarget]
    );

    return (
        <>
            <Card sx={sx}>
                <StatusTabsFilterWrapper
                    filterField={STATUS_FILTER_FIELD}
                    value={filters.state.status}
                    onChange={handleFilterChange}
                    getCount={getStatusCount}
                />

                <FlexibleTableToolbar
                    filterFields={BASE_FILTER_FIELDS}
                    filterValues={filters.state}
                    onFilterChange={handleFilterChange}
                    onSearchChange={handleSearchChange}
                />

                <Box sx={{ position: 'relative' }}>
                    <Scrollbar>
                        <Table size={table.dense ? 'small' : 'medium'} sx={{ width: '100%', minWidth: 800 }}>
                            <TableHeadCustom order={table.order} orderBy={table.orderBy} headLabel={TABLE_HEAD} />

                            <TableBody>
                                {isLoading || isFetching ? (
                                    <TableBodySkeleton
                                        rowCount={table.rowsPerPage}
                                        cellCount={TABLE_HEAD.length}
                                        dense={table.dense}
                                    />
                                ) : (
                                    <>
                                        {records.map((row, index) => (
                                            <FloorPlanTableRow
                                                key={row.id}
                                                row={row}
                                                serialNumber={table.page * table.rowsPerPage + index + 1}
                                                onUpload={canManage ? setUploadTarget : undefined}
                                                onExportZip={onExportFloor}
                                                exportingZip={!!exportingFloorId && exportingFloorId === (row.id || row._id)}
                                                zipBlocked={!!exportDisabledFloorIds?.has(row.id || row._id)}
                                                siteZipStatus={siteZipStatus}
                                                zipStatus={
                                                    trackedExport?.floorPlanId === (row.id || row._id)
                                                        ? trackedExport.status
                                                        : null
                                                }
                                                ownerDashboard={ownerDashboard}
                                                clickable
                                            />
                                        ))}

                                        <TableNoData notFound={notFound} title="No floors found" />
                                    </>
                                )}
                            </TableBody>
                        </Table>
                    </Scrollbar>
                </Box>

                <TablePaginationCustom
                    page={table.page}
                    dense={table.dense}
                    count={totalCount}
                    rowsPerPage={table.rowsPerPage}
                    onPageChange={table.onChangePage}
                    onChangeDense={table.onChangeDense}
                    onRowsPerPageChange={table.onChangeRowsPerPage}
                />
            </Card>

            <UploadFloorPlanDialog
                open={!!uploadTarget}
                onClose={() => setUploadTarget(null)}
                onUpload={handleUploadSubmit}
                title={uploadTarget ? `Upload plan — ${uploadTarget.name} (${uploadTarget.branch})` : undefined}
            />
        </>
    );
}
