import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LoadingButton from '@mui/lab/LoadingButton';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import LinearProgress from '@mui/material/LinearProgress';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { formatStr } from 'src/utils/format-time';

import { Scrollbar } from 'src/components/scrollbar';
import { toast } from 'src/components/snackbar';
import { TableHeadCustom, TableSkeleton } from 'src/components/table';

import {
  useGetOrganizationModuleAccessQuery,
  useUpdateOrganizationModuleAccessMutation,
} from 'src/store/Reducer/organizations-api';

import { MODULE_CATALOG, mockModuleAccessResponse } from './mocks/data';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'module', label: 'Module', minWidth: 280 },
  { id: 'enabled', label: 'Access', width: 120, align: 'center' },
  { id: 'purchasedAt', label: 'Activation At', width: 240 },
  { id: 'expiresAt', label: 'Expiry date', width: 240 },
];

const FALLBACK_MODULES = mockModuleAccessResponse.data.moduleAccess;

// Merge the API's module-access list onto the full catalog so every module is
// represented (enabled or not), matching the payload requirement.
function mergeWithCatalog(apiModules = []) {
  const rawList = Array.isArray(apiModules)
    ? apiModules
    : apiModules?.moduleAccess || apiModules?.data || [];

  const seenSlugs = new Set();
  const result = [];

  // 1. Process items from API response first, maintaining exact response metadata & order
  rawList.forEach((item) => {
    if (!item?.moduleSlug) return;
    seenSlugs.add(item.moduleSlug);

    const catalogMatch = MODULE_CATALOG.find((m) => m.moduleSlug === item.moduleSlug);

    result.push({
      moduleSlug: item.moduleSlug,
      name: item.name || catalogMatch?.name || item.moduleSlug,
      description: item.description || catalogMatch?.description || '',
      enabled: Boolean(item.enabled),
      purchasedAt: item.purchasedAt ?? null,
      expiresAt: item.expiresAt ?? null,
    });
  });

  // 2. Append any catalog items not present in the API response
  MODULE_CATALOG.forEach((catMod) => {
    if (!seenSlugs.has(catMod.moduleSlug)) {
      result.push({
        moduleSlug: catMod.moduleSlug,
        name: catMod.name,
        description: catMod.description,
        enabled: false,
        purchasedAt: null,
        expiresAt: null,
      });
    }
  });

  return result;
}

// ----------------------------------------------------------------------

export function OrganizationModuleAccess({ organizationId }) {
  const { data, isLoading, isFetching, isError } = useGetOrganizationModuleAccessQuery(
    organizationId,
    { skip: !organizationId }
  );

  const [updateOrganizationModuleAccess, { isLoading: isUpdating }] =
    useUpdateOrganizationModuleAccessMutation();

  const initialModules = useMemo(
    () => mergeWithCatalog(isError ? FALLBACK_MODULES : data ?? []),
    [data, isError]
  );

  const [modules, setModules] = useState(initialModules);

  useEffect(() => {
    setModules(initialModules);
  }, [initialModules]);

  const isDirty = useMemo(
    () => JSON.stringify(modules) !== JSON.stringify(initialModules),
    [modules, initialModules]
  );

  const handleToggle = (moduleSlug) => {
    setModules((prev) =>
      prev.map((mod) => {
        if (mod.moduleSlug !== moduleSlug) return mod;

        const enabled = !mod.enabled;
        return {
          ...mod,
          enabled,
          purchasedAt: enabled
            ? (mod.purchasedAt || dayjs().toISOString())
            : mod.purchasedAt,
        };
      })
    );
  };

  const handleDateChange = (moduleSlug, key, newValue) => {
    const value =
      newValue && dayjs(newValue).isValid() ? dayjs(newValue).toISOString() : null;

    setModules((prev) =>
      prev.map((mod) => (mod.moduleSlug === moduleSlug ? { ...mod, [key]: value } : mod))
    );
  };

  // All modules go into the payload, enabled or not.
  const buildPayload = () => ({
    moduleAccess: modules.map(({ moduleSlug, enabled, expiresAt, purchasedAt }) => ({
      moduleSlug,
      enabled,
      purchasedAt: purchasedAt || null,
      expiresAt: expiresAt || null,
    })),
  });

  const handleSave = async () => {
    try {
      const payload = buildPayload();
      await updateOrganizationModuleAccess({ organizationId, ...payload }).unwrap();
      toast.success('Module access updated successfully');
    } catch (error) {
      console.error('Update module access error:', error);
      const errorMessage =
        error?.data?.message ||
        error?.data?.msg ||
        error?.data?.error ||
        error?.error ||
        error?.message ||
        'Failed to update module access';
      toast.error(errorMessage);
    }
  };

  const handleReset = () => setModules(initialModules);

  return (
    <Card>
      <CardHeader
        sx={{ pb: 1.5 }}
        title="Module Access"
        subheader="Enable modules for this organization. Activation At is set to today when access is turned on; expiry date is optional."
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              color="inherit"
              disabled={!isDirty || isUpdating}
              onClick={handleReset}
            >
              Reset
            </Button>
            <LoadingButton
              color="primary"
              variant="contained"
              disabled={!isDirty}
              loading={isUpdating}
              onClick={handleSave}
            >
              Save changes
            </LoadingButton>
          </Box>
        }
      />

      {/* {isError && (
        <Alert severity="warning" sx={{ mx: 3, mb: 1 }}>
          Could not load module access from the server — showing default values.
        </Alert>
      )} */}

      <Box sx={{ position: 'relative' }}>
        {isFetching && (
          <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 9 }} />
        )}

        <Scrollbar>
          <Table sx={{ minWidth: 880 }}>
            <TableHeadCustom headLabel={TABLE_HEAD} />

            <TableBody>
              {isLoading ? (
                [...Array(6)].map((_, index) => <TableSkeleton key={index} />)
              ) : (
                modules.map((mod) => (
                  <TableRow key={mod.moduleSlug} hover>
                    <TableCell>
                      <Typography variant="subtitle2">{mod.name}</Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {mod.description}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Switch
                        checked={mod.enabled}
                        onChange={() => handleToggle(mod.moduleSlug)}
                        inputProps={{ 'aria-label': `Toggle ${mod.name}` }}
                      />
                    </TableCell>

                    <TableCell sx={{ verticalAlign: 'middle' }}>
                      <DatePicker
                        disabled={!mod.enabled}
                        value={mod.purchasedAt && dayjs(mod.purchasedAt).isValid() ? dayjs(mod.purchasedAt) : null}
                        onChange={(newValue) =>
                          handleDateChange(mod.moduleSlug, 'purchasedAt', newValue)
                        }
                        format={formatStr.split.date}
                        slotProps={{
                          textField: { fullWidth: true, size: 'small' },
                          field: { clearable: true },
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ verticalAlign: 'middle' }}>
                      <DatePicker
                        disabled={!mod.enabled}
                        value={mod.expiresAt && dayjs(mod.expiresAt).isValid() ? dayjs(mod.expiresAt) : null}
                        onChange={(newValue) =>
                          handleDateChange(mod.moduleSlug, 'expiresAt', newValue)
                        }
                        format={formatStr.split.date}
                        slotProps={{
                          textField: { fullWidth: true, size: 'small' },
                          field: { clearable: true },
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Scrollbar>
      </Box>
    </Card>
  );
}
