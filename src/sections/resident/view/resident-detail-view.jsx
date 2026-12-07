import { useMemo, useState } from 'react';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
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
import { fDateTime } from 'src/utils/format-time';

import { useGetResidentQuery } from 'src/store/Reducer/residents-api';
import { getPeepLevelMeta, getPeepRecordById, PEEP_RECORDS } from 'src/sections/peep-records/mocks/data';

import {
    getMockResidentById,
    RESIDENT_CARE_LEVEL_OPTIONS,
    RESIDENT_STATUS_OPTIONS,
    RESIDENT_ADMISSION_STATUS_OPTIONS,
} from '../mocks/data';
import { ResidentAddEditDialog } from '../resident-add-edit-dialog';
import { ResidentDetailSkeleton } from '../resident-detail-skeleton';
import { ResidentSecurityDialog } from '../resident-security-dialog';
import { ResidentRestrictionDialog } from '../resident-restriction-dialog';
import { ResidentOutDialog, isResidentOut } from '../resident-out-dialog';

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

    // This view is mounted under three different dashboards (site manager,
    // line manager, owner) — resolve the right breadcrumb/back links from the
    // current URL rather than needing a prop threaded through each page.
    const { dashboardRoot, residentsRoot } = useMemo(() => {
        if (isOwner) return { dashboardRoot: paths.owner.root, residentsRoot: paths.owner.residents.root };
        if (isLineManager) return { dashboardRoot: paths.lineManager.root, residentsRoot: paths.lineManager.residents };
        return { dashboardRoot: paths.siteManager.root, residentsRoot: paths.siteManager.residents.root };
    }, [isLineManager, isOwner]);

    const statusValue = resident?.admissionStatus || resident?.status;
    const status =
        RESIDENT_ADMISSION_STATUS_OPTIONS.find((option) => option.value === statusValue) ||
        RESIDENT_STATUS_OPTIONS.find((option) => option.value === statusValue);
    const residentPeepLevel = resident?.peep?.level || resident?.peep?.peepLevel || resident?.careLevel;
    const careLevel = RESIDENT_CARE_LEVEL_OPTIONS.find((option) => option.value === residentPeepLevel);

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
                        <InfoItem
                            label="Care level"
                            value={
                                <Label
                                    variant="soft"
                                    color={careLevel?.value === 'high' ? 'error' : careLevel?.value === 'medium' ? 'warning' : 'success'}
                                >
                                    {careLevel?.label || '—'}
                                </Label>
                            }
                        />
                        <InfoItem label="Status" value={<Label variant="soft" color={status?.color || 'default'}>{status?.label || '—'}</Label>} />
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
                            label="Security password"
                            value={
                                <Stack direction="row" spacing={0.25} alignItems="center">
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                        ••••••••
                                    </Typography>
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
                        <DetailItem
                            label="PEEP Status"
                            value={
                                peepRecord.status ? (
                                    <Label variant="soft" color={peepRecord.status === 'draft' ? 'default' : 'info'}>
                                        {formatStatus(peepRecord.status)}
                                    </Label>
                                ) : null
                            }
                        />
                        <DetailItem label="Zone" value={peepRecord.zone} />
                        <DetailItem label="Score" value={peepRecord.score} />
                        <DetailItem label="Review Due" value={formatDate(peepRecord.reviewDueAt)} />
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

function humanizeKey(value) {
    if (value === null || value === undefined || value === '') return '';
    if (/^n[\s_/-]?a$/i.test(String(value))) return 'N/A';
    const text = String(value)
        .replace(/[_-]+/g, ' ')
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .trim();
    return text.charAt(0).toUpperCase() + text.slice(1);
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

    const optionLabel = (answer, question, key) => {
        const options = question?.options?.length ? question.options : answer?.options;
        return options?.find((option) => option.key === key)?.label || humanizeKey(key);
    };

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
                const type = answer.type || question?.type;
                const values = Array.isArray(answer.value) ? answer.value : [answer.value];
                const filled = values.filter((value) => value !== null && value !== undefined && value !== '');
                const text =
                    type === 'text'
                        ? filled.join(', ')
                        : filled.map((key) => optionLabel(answer, question, key)).join(', ');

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