import { useMemo, useState } from 'react';

import LoadingButton from '@mui/lab/LoadingButton';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { EmptyContent } from 'src/components/empty-content';
import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';
import { useBoolean } from 'src/hooks/use-boolean';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { DashboardContent } from 'src/layouts/dashboard';
import { useParams, usePathname, useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { fDate, fDateTime } from 'src/utils/format-time';

import { useGetResidentQuery } from 'src/store/Reducer/residents-api';
import { getPeepLevelMeta, getPeepRecordById, PEEP_RECORDS } from 'src/sections/peep-records/mocks/data';

import {
    getMockResidentById,
    RESIDENT_STATUS_OPTIONS,
    RESIDENT_ADMISSION_STATUS_OPTIONS,
} from '../mocks/data';
import { ResidentAddEditDialog } from '../resident-add-edit-dialog';
import { ResidentDetailSkeleton } from '../resident-detail-skeleton';
import { ResidentSecurityDialog } from '../resident-security-dialog';
import { ResidentRestrictionDialog } from '../resident-restriction-dialog';
import { ResidentOutDialog, isResidentOut } from '../resident-out-dialog';
import { formatPeepAnswerText, useResidentPeepPdfDownload } from '../peep-utils';
import { ResidentPeepHistory } from '../resident-peep-history';

export function ResidentDetailView() {
    const { id } = useParams();
    const router = useRouter();
    const pathname = usePathname();

    const isOwner = pathname.startsWith(paths.owner.root);
    const isLineManager = pathname.startsWith(paths.lineManager.root);

    const { organizationId } = useCurrentOrganization();

    const {
        data: apiResident,
        isLoading,
        refetch: refetchResident,
    } = useGetResidentQuery(
        { residentId: id, organizationId },
        { skip: !organizationId || !id }
    );

    const securityDialog = useBoolean();
    const editDialog = useBoolean();
    const restrictionDialog = useBoolean();
    const outDialog = useBoolean();

    const [mockResident, setMockResident] = useState(() => getMockResidentById(id));
    const [localResident, setLocalResident] = useState(null);

    const resident = localResident || apiResident || mockResident;

    const isOut = isResidentOut(resident);

    const { downloadPeepPdf, downloadingId: downloadingPdfId } = useResidentPeepPdfDownload(organizationId);
    const residentId = resident?._id || id;

    // This view is mounted under three different dashboards (site manager,
    // line manager, owner) — resolve the right breadcrumb/back links from the
    // current URL rather than needing a prop threaded through each page.
    const { dashboardRoot, residentsRoot } = useMemo(() => {
        if (isOwner) return { dashboardRoot: paths.owner.root, residentsRoot: paths.owner.residents.root };
        if (isLineManager) return { dashboardRoot: paths.lineManager.root, residentsRoot: paths.lineManager.residents };
        return { dashboardRoot: paths.siteManager.root, residentsRoot: paths.siteManager.residents.root };
    }, [isLineManager, isOwner]);

    if (isLoading && !localResident) {
        return <ResidentDetailSkeleton />;
    }

    if (!resident) {
        return (
            <DashboardContent>
                <Box sx={{ mb: 2 }}>
                    <Button onClick={router.back} startIcon={<Iconify icon="eva:arrow-ios-back-fill" />}>
                        Back
                    </Button>
                </Box>
                <EmptyContent filled title="Resident not found" sx={{ py: 10 }} />
            </DashboardContent>
        );
    }

    return (
        <DashboardContent>
            <Box sx={{ mb: 2 }}>
                <Button onClick={router.back} startIcon={<Iconify icon="eva:arrow-ios-back-fill" />}>
                    Back
                </Button>
            </Box>

            <CustomBreadcrumbs
                heading="Resident details"
                links={[
                    { name: 'Dashboard', href: dashboardRoot },
                    { name: 'Residents', href: residentsRoot },
                    { name: resident.name },
                ]}
                action={
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" useFlexGap>
                        <LoadingButton
                            variant="outlined"
                            color="primary"
                            loading={downloadingPdfId === residentId}
                            loadingPosition="start"
                            startIcon={<Iconify icon="solar:download-minimalistic-bold" />}
                            onClick={() => downloadPeepPdf({ ...resident, _id: residentId })}
                        >
                            Download PEEP PDF
                        </LoadingButton>
                        <Button
                            variant={resident?.restricted ? 'contained' : 'outlined'}
                            color={resident?.restricted ? 'error' : 'primary'}
                            startIcon={<Iconify icon="solar:user-block-bold" />}
                            onClick={restrictionDialog.onTrue}
                        >
                            {resident?.restricted ? 'Restricted' : 'Restrict Resident'}
                        </Button>
                        <Button
                            variant={isOut ? 'contained' : 'outlined'}
                            color={isOut ? 'error' : 'primary'}
                            startIcon={<Iconify icon={isOut ? 'solar:login-2-bold' : 'solar:logout-2-bold'} />}
                            onClick={outDialog.onTrue}
                        >
                            {isOut ? 'Mark In' : 'Mark Out'}
                        </Button>
                        <Button
                            variant="outlined"
                            color="primary"
                            startIcon={<Iconify icon="solar:shield-keyhole-bold" />}
                            onClick={securityDialog.onTrue}
                        >
                            Edit Security
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<Iconify icon="solar:pen-bold" />}
                            onClick={editDialog.onTrue}
                        >
                            Edit Resident
                        </Button>
                    </Stack>
                }
                sx={{ mb: 3 }}
            />

            <ResidentDetailContent
                resident={resident}
                residentId={id}
                organizationId={organizationId}
                showHistory={Boolean(apiResident)}
            />

            <ResidentSecurityDialog
                open={securityDialog.value}
                resident={resident}
                onClose={securityDialog.onFalse}
                onSave={setLocalResident}
                organizationId={organizationId}
            />

            <ResidentAddEditDialog
                open={editDialog.value}
                currentResident={resident}
                onClose={editDialog.onFalse}
                onSave={(updated) => {
                    // API residents refetch after the update (Resident tag), so drop the local copy
                    // to show the fresh data, including the edited PEEP answers.
                    if (apiResident) {
                        setLocalResident(null);
                        refetchResident?.();
                    } else {
                        setLocalResident(updated);
                    }
                }}
                ownerDashboard={isOwner}
                organizationId={organizationId}
            />

            <ResidentRestrictionDialog
                open={restrictionDialog.value}
                resident={resident}
                onClose={restrictionDialog.onFalse}
                onSave={setLocalResident}
                organizationId={organizationId}
            />

            <ResidentOutDialog
                open={outDialog.value}
                resident={resident}
                onClose={outDialog.onFalse}
                onSave={(updated) => {
                    setLocalResident(updated);
                    refetchResident?.();
                }}
                organizationId={organizationId}
            />
        </DashboardContent>
    );
}

// ----------------------------------------------------------------------
// Resident summary + PEEP record + PEEP history. Used by the resident detail page
// and by the PEEP Floor Map (details of the clicked pin's resident).
// ----------------------------------------------------------------------

export function ResidentDetailContent({ resident, residentId: id, organizationId, showHistory = false }) {
    const pathname = usePathname();
    const isOwner = pathname.startsWith(paths.owner.root);
    const isSiteManager = pathname.startsWith(paths.siteManager.root) || pathname.startsWith('/site-manager');
    // Same visibility rule as the residents table (resident-table-row.jsx).
    const canViewPassword = isOwner || isSiteManager;

    const [showPassword, setShowPassword] = useState(false);

    const isOut = isResidentOut(resident);
    const securityPassword = resident?.visitorPasscode || resident?.securityPassword || resident?.passcode || '';

    const peepRecordId =
        resident?.peepRecordId ||
        resident?.peepId ||
        resident?.peepRecord?._id ||
        resident?.peepRecord?.id ||
        resident?.peep?._id ||
        resident?.peep?.id ||
        (typeof resident?.peepRecord === 'string' ? resident.peepRecord : null) ||
        (typeof resident?.peep === 'string' ? resident.peep : null);

    const mockPeepRecord = useMemo(() => {
        if (!id && !resident?._id) return null;
        const lookupId = peepRecordId || resident?._id || id;
        return (
            getPeepRecordById(lookupId) ||
            PEEP_RECORDS.find((r) => r.residentId === id || r.residentId === resident?._id || r.id === lookupId) ||
            null
        );
    }, [id, resident?._id, peepRecordId]);

    const peepRecord = useMemo(() => {
        if (resident?.peep && typeof resident.peep === 'object') {
            return {
                ...resident.peep,
                resident: {
                    name: resident.name,
                    email: resident.email,
                    roomNumber: resident.roomNumber,
                },
                branch: resident.branch,
            };
        }
        return (
            (typeof resident?.peepRecord === 'object' && resident?.peepRecord ? resident.peepRecord : null) ||
            mockPeepRecord
        );
    }, [resident, mockPeepRecord]);

    // Next PEEP evaluation review (peep.reviewDueAt from the API; never the mock record).
    const peepReviewDueAt =
        resident?.peep?.reviewDueAt ||
        (typeof resident?.peepRecord === 'object' ? resident?.peepRecord?.reviewDueAt : null) ||
        null;
    const isPeepReviewOverdue =
        Boolean(peepReviewDueAt) && new Date(peepReviewDueAt).setHours(23, 59, 59, 999) < Date.now();

    const statusValue = resident?.admissionStatus || resident?.status;
    const status =
        RESIDENT_ADMISSION_STATUS_OPTIONS.find((option) => option.value === statusValue) ||
        RESIDENT_STATUS_OPTIONS.find((option) => option.value === statusValue);

    if (!resident) return null;

    return (
        <>
            <Card sx={{ p: 3, mb: 3 }}>
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={3}
                    alignItems={{ xs: 'flex-start', md: 'center' }}
                    justifyContent="space-between"
                >
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar alt={resident.name} src={resident.photoUrl || resident.image} sx={{ width: 56, height: 56, textTransform: 'capitalize' }}>
                            {resident.name?.charAt(0)}
                        </Avatar>
                        <Stack>
                            <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>{resident.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                                {resident.email || '—'}
                            </Typography>
                        </Stack>
                    </Stack>

                    <Stack direction="row" spacing={4} flexWrap="wrap" useFlexGap>
                        <InfoItem label="Room" value={resident.roomNumber || '—'} />
                        <InfoItem label="Site" value={resident.branch?.name || resident.branchName || resident.branch || '—'} />
                        <InfoItem label="Status" value={<Label variant="soft" color={status?.color || 'default'}>{status?.label || '—'}</Label>} />
                        <InfoItem
                            label="Next PEEP evaluation review due at"
                            value={
                                peepReviewDueAt ? (
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <span>{fDate(peepReviewDueAt)}</span>
                                        {isPeepReviewOverdue && (
                                            <Label variant="soft" color="error">
                                                Overdue
                                            </Label>
                                        )}
                                    </Stack>
                                ) : (
                                    '—'
                                )
                            }
                        />
                        {resident.restricted && (
                            <InfoItem
                                label="Restriction"
                                value={
                                    <Label variant="soft" color="error">
                                        Restricted
                                    </Label>
                                }
                            />
                        )}
                        {isOut && (
                            <InfoItem
                                label="Location"
                                value={
                                    <Label variant="soft" color="error">
                                        Out of facility
                                    </Label>
                                }
                            />
                        )}
                        <InfoItem
                            label="Visitor passcode"
                            value={
                                <Stack direction="row" spacing={0.25} alignItems="center">
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontFamily: 'monospace',
                                            fontWeight: 600,
                                            // Fixed width (monospace: 1ch per character) so the eye icon
                                            // stays in place when toggling between the mask and the value.
                                            width: `${Math.max(8, securityPassword.length)}ch`,
                                        }}
                                    >
                                        {securityPassword ? (showPassword ? securityPassword : '••••••••') : '—'}
                                    </Typography>
                                    {/* No passcode set → nothing to reveal, so no eye icon. */}
                                    {canViewPassword && securityPassword && (
                                        <Tooltip title={showPassword ? 'Hide Visitor Passcode' : 'Show Visitor Passcode'}>
                                            <IconButton size="small" color="default" onClick={() => setShowPassword((prev) => !prev)}>
                                                <Iconify
                                                    icon={showPassword ? 'solar:eye-closed-bold' : 'solar:eye-bold'}
                                                    width={16}
                                                />
                                            </IconButton>
                                        </Tooltip>
                                    )}
                                </Stack>
                            }
                        />
                    </Stack>
                </Stack>
            </Card>

            <Typography variant="h6" sx={{ mb: 1.5 }}>
                PEEP record
            </Typography>
            <Card sx={{ p: peepRecord ? 3 : 0 }}>
                {peepRecord ? (
                    <Box
                        sx={{
                            display: 'grid',
                            rowGap: 2.5,
                            columnGap: 3,
                            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                        }}
                    >
                        <DetailItem
                            label="Resident"
                            sx={{ textTransform: 'capitalize' }}
                            value={
                                peepRecord?.resident?.name ||
                                peepRecord?.residentName ||
                                (peepRecord?.resident
                                    ? `${peepRecord.resident.firstName || ''} ${peepRecord.resident.lastName || ''}`.trim()
                                    : '') ||
                                peepRecord?.name ||
                                '—'
                            }
                        />
                        <DetailItem
                            label="Email"
                            value={
                                peepRecord?.resident?.email ||
                                peepRecord?.email ||
                                '—'
                            }
                        />
                        <DetailItem
                            label="Room"
                            value={
                                peepRecord?.resident?.roomNumber ||
                                peepRecord?.roomNumber ||
                                '—'
                            }
                        />
                        <DetailItem
                            label="Site"
                            value={
                                (typeof peepRecord?.branch === 'object' ? peepRecord.branch?.name : null) ||
                                peepRecord?.branchName ||
                                (typeof peepRecord?.branch === 'string' ? peepRecord.branch : null) ||
                                '—'
                            }
                        />
                        <DetailItem
                            label="Floor"
                            value={
                                peepRecord?.floorName ||
                                resident?.floorName ||
                                peepRecord?.floor ||
                                peepRecord?.pin?.floorPlan?.name ||
                                peepRecord?.floorPlan?.name ||
                                peepRecord?.floorNumber ||
                                '—'
                            }
                        />
                        <DetailItem
                            label="PEEP Level"
                            value={
                                (() => {
                                    const levelMeta = getPeepLevelMeta(
                                        peepRecord?.peepLevel || peepRecord?.level
                                    );
                                    return (
                                        <Label variant="soft" color={levelMeta.color}>
                                            {levelMeta.label}
                                        </Label>
                                    );
                                })()
                            }
                        />
                        <DetailItem label="Consent Status" value={formatStatus(peepRecord.consentStatus)} />
                        <DetailItem label="Zone" value={peepRecord.zone} />
                        <DetailItem label="Score" value={peepRecord.score} />
                        <DetailItem label="Next PEEP evaluation review due at" value={formatDate(peepRecord.reviewDueAt)} />
                        <DetailItem label="Last Reviewed" value={formatDate(peepRecord.lastReviewedAt)} />
                        {peepRecord.primaryRoute && (
                            <DetailItem label="Primary Route" value={peepRecord.primaryRoute} />
                        )}
                        {peepRecord.secondaryRoute && (
                            <DetailItem label="Secondary Route" value={peepRecord.secondaryRoute} />
                        )}
                        {peepRecord.equipmentRequired && (
                            <DetailItem label="Equipment Required" value={peepRecord.equipmentRequired} />
                        )}
                        {peepRecord.responsibleStaff && (
                            <DetailItem label="Responsible Staff" value={peepRecord.responsibleStaff} />
                        )}
                        {(peepRecord.supportNeeds || peepRecord.peepSummary) && (
                            <DetailItem
                                label="Support Needs"
                                value={peepRecord.supportNeeds || peepRecord.peepSummary}
                                sx={{ gridColumn: { sm: 'span 2' } }}
                            />
                        )}
                        {peepRecord.mcaBestInterestNotes && (
                            <DetailItem
                                label="MCA Best-Interest Notes"
                                value={peepRecord.mcaBestInterestNotes}
                                sx={{ gridColumn: { sm: 'span 2' } }}
                            />
                        )}

                        <PeepAnswers answers={peepRecord.answers} questions={peepRecord.questions} />
                    </Box>
                ) : (
                    <EmptyContent
                        title="No PEEP record for this resident"
                        description="A Personal Emergency Evacuation Plan hasn't been created for them yet."
                        sx={{ py: 6 }}
                    />
                )}
            </Card>

            {peepRecord && showHistory && (
                <>
                    <Typography variant="h6" sx={{ mt: 3, mb: 1.5 }}>
                        PEEP history
                    </Typography>
                    <ResidentPeepHistory
                        key={resident._id || id}
                        organizationId={organizationId}
                        residentId={resident._id || id}
                        questions={peepRecord.questions}
                    />
                </>
            )}
        </>
    );
}

function DetailItem({ label, value, sx }) {
    const content = value === null || value === undefined || value === '' ? '—' : value;

    return (
        <Stack spacing={0.5} sx={sx}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {label}
            </Typography>
            <Typography variant="body2" component="div" sx={{ fontWeight: 600 }}>
                {content}
            </Typography>
        </Stack>
    );
}

function PeepAnswers({ answers, questions }) {
    const list = Array.isArray(answers) ? answers : [];

    const questionsById = useMemo(() => {
        const map = new Map();
        (Array.isArray(questions) ? questions : []).forEach((question) =>
            map.set(String(question._id), question)
        );
        return map;
    }, [questions]);

    return (
        <>
            <Divider sx={{ gridColumn: { sm: 'span 2' }, borderStyle: 'dashed' }} />

            <Typography variant="subtitle1" sx={{ gridColumn: { sm: 'span 2' } }}>
                PEEP questions
            </Typography>

            {!list.length && (
                <Typography variant="body2" color="text.secondary" sx={{ gridColumn: { sm: 'span 2' } }}>
                    No PEEP questions have been answered yet.
                </Typography>
            )}

            {list.map((answer, index) => {
                const question = questionsById.get(String(answer.questionId));
                const text = formatPeepAnswerText(answer.value, {
                    type: answer.type || question?.type,
                    options: question?.options?.length ? question.options : answer.options,
                });

                return (
                    <DetailItem
                        key={answer.questionId || index}
                        label={answer.prompt || question?.prompt || 'Question'}
                        value={
                            text || answer.otherText ? (
                                <>
                                    {text}
                                    {answer.otherText && (
                                        <Box component="span" sx={{ display: 'block' }}>
                                            Other: {answer.otherText}
                                        </Box>
                                    )}
                                </>
                            ) : null
                        }
                    />
                );
            })}
        </>
    );
}

function formatDate(value) {
    return value ? fDateTime(value) : '—';
}

function formatStatus(value) {
    if (!value) return '—';

    return value
        .split(/[\s_-]+/)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function InfoItem({ label, value }) {
    return (
        <Stack spacing={0.5}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Box sx={{ typography: 'body2' }}>{value}</Box>
        </Stack>
    );
}