import { useMemo } from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

import { getErrorMessage } from 'src/utils/get-error-msg';

import { EmptyContent } from 'src/components/empty-content';
import { Scrollbar } from 'src/components/scrollbar';
import { TableBodySkeleton, TableHeadCustom, TablePaginationCustom, useTable } from 'src/components/table';

import { useGetResidentPeepHistoryQuery } from 'src/store/Reducer/residents-api';

import { mapQuestionsByKey } from './peep-utils';
import { ResidentPeepHistoryRow } from './resident-peep-history-row';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
    { id: 'sr', label: 'Sr#', width: 60 },
    { id: 'createdAt', label: 'Date & time', width: 180 },
    { id: 'actor', label: 'Changed by', minWidth: 180 },
    { id: 'action', label: 'Action', width: 110 },
    { id: 'summary', label: 'Summary', minWidth: 280 },
    { id: 'expand', label: '', width: 60, align: 'right' },
];

// ----------------------------------------------------------------------

/**
 * Paginated audit trail of a resident's PEEP record (who changed what, and when).
 * Refreshes automatically after `updateResident` (ResidentPeepHistory tag).
 *
 * @param {string} organizationId
 * @param {string} residentId
 * @param {Array} questions - the resident's PEEP questions, used to label `answers.<key>` changes
 */
export function ResidentPeepHistory({ organizationId, residentId, questions, sx }) {
    const table = useTable({ defaultDense: true });

    const { data, isFetching, isError, error } = useGetResidentPeepHistoryQuery(
        { organizationId, residentId, page: table.page + 1, limit: table.rowsPerPage },
        { skip: !organizationId || !residentId }
    );

    const questionsByKey = useMemo(() => mapQuestionsByKey(questions), [questions]);

    const records = data?.data ?? [];
    const totalCount = data?.meta?.totalRecords ?? records.length;

    const renderBody = () => {
        if (isFetching) {
            return (
                <TableBodySkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} dense={table.dense} />
            );
        }

        if (isError || !records.length) {
            return (
                <TableRow>
                    <TableCell colSpan={TABLE_HEAD.length}>
                        <EmptyContent
                            filled
                            title={isError ? 'Unable to load PEEP history' : 'No PEEP history yet'}
                            description={
                                isError ? getErrorMessage(error) : "Changes to this resident's PEEP will appear here."
                            }
                            sx={{ py: 6 }}
                        />
                    </TableCell>
                </TableRow>
            );
        }

        return records.map((row, index) => (
            <ResidentPeepHistoryRow
                key={row._id}
                row={row}
                serialNumber={table.page * table.rowsPerPage + index + 1}
                colSpan={TABLE_HEAD.length}
                questionsByKey={questionsByKey}
            />
        ));
    };

    return (
        <Card sx={sx}>
            <Scrollbar>
                <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 800 }}>
                    <TableHeadCustom headLabel={TABLE_HEAD} />
                    <TableBody>{renderBody()}</TableBody>
                </Table>
            </Scrollbar>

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
    );
}
