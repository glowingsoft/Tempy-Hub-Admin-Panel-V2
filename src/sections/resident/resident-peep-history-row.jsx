import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import { humanizeKey } from 'src/utils/change-case';
import { fDateTime } from 'src/utils/format-time';

import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';

import { getPeepLevelMeta } from 'src/sections/peep-records/mocks/data';

import { formatPeepChangeValue, getPeepChangeLabel } from './peep-utils';

// ----------------------------------------------------------------------

const SUMMARY_LIMIT = 2;

const ACTION_COLORS = { created: 'success', updated: 'info', deleted: 'error' };

const CHANGE_HEAD = ['Field', 'From', 'To'];

// ----------------------------------------------------------------------

export function ResidentPeepHistoryRow({ row, serialNumber, colSpan, questionsByKey }) {
    const open = useBoolean();

    const changes = Array.isArray(row.changes) ? row.changes : [];
    const action = row.action || 'updated';
    const isCreated = action === 'created';
    const extra = isCreated ? 0 : Math.max(changes.length - SUMMARY_LIMIT, 0);

    const summary = isCreated
        ? `PEEP created · ${changes.length} field${changes.length === 1 ? '' : 's'} set`
        : changes
              .slice(0, SUMMARY_LIMIT)
              .map(
                  ({ field, from, to }) =>
                      `${getPeepChangeLabel(field, questionsByKey)}: ${formatPeepChangeValue(field, from, questionsByKey)} → ${formatPeepChangeValue(field, to, questionsByKey)}`
              )
              .join(' · ');

    return (
        <>
            <TableRow hover sx={{ '& > td': { borderBottom: open.value ? 'none' : undefined } }}>
                <TableCell>{serialNumber}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.createdAt ? fDateTime(row.createdAt) : '—'}</TableCell>

                <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                            alt={row.actor?.name}
                            src={row.actor?.photoUrl}
                            sx={{ width: 32, height: 32, textTransform: 'capitalize' }}
                        >
                            {row.actor?.name?.charAt(0)}
                        </Avatar>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                            {row.actor?.name?.trim() || '—'}
                        </Typography>
                    </Stack>
                </TableCell>

                <TableCell>
                    <Label variant="soft" color={ACTION_COLORS[action] || 'default'}>
                        {humanizeKey(action)}
                    </Label>
                </TableCell>

                <TableCell>
                    <Typography variant="body2">
                        {summary || '—'}
                        {extra > 0 && (
                            <Box component="span" sx={{ color: 'text.secondary', ml: 0.5 }}>
                                · +{extra} more
                            </Box>
                        )}
                    </Typography>
                </TableCell>

                <TableCell align="right">
                    <IconButton
                        size="small"
                        color={open.value ? 'inherit' : 'default'}
                        onClick={open.onToggle}
                        disabled={!changes.length}
                    >
                        <Iconify icon={open.value ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'} />
                    </IconButton>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={colSpan} sx={{ p: 0, border: open.value ? undefined : 'none' }}>
                    <Collapse in={open.value} timeout="auto" unmountOnExit>
                        <Box sx={{ px: 2, py: 1.5, bgcolor: 'background.neutral' }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        {CHANGE_HEAD.map((label) => (
                                            <TableCell key={label} sx={{ width: '33%' }}>
                                                {label}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {changes.map(({ field, from, to }, index) => (
                                        <TableRow key={`${field}-${index}`}>
                                            <TableCell sx={{ fontWeight: 600 }}>
                                                {getPeepChangeLabel(field, questionsByKey)}
                                            </TableCell>
                                            <TableCell>
                                                <ChangeValue field={field} value={from} questionsByKey={questionsByKey} />
                                            </TableCell>
                                            <TableCell>
                                                <ChangeValue field={field} value={to} questionsByKey={questionsByKey} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
}

// ----------------------------------------------------------------------

function ChangeValue({ field, value, questionsByKey }) {
    if (field === 'peepLevel' && value) {
        const level = getPeepLevelMeta(value);
        return (
            <Label variant="soft" color={level.color}>
                {level.label}
            </Label>
        );
    }

    return formatPeepChangeValue(field, value, questionsByKey);
}
