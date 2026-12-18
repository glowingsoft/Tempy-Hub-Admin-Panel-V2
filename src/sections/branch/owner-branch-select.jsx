import { useCallback, useEffect, useRef, useState } from 'react';

import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';

import { Iconify } from 'src/components/iconify';
import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';

import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';

// ----------------------------------------------------------------------

export const ALL_BRANCHES_VALUE = 'all';

const ALL_SITES_OPTION = { value: ALL_BRANCHES_VALUE, label: 'All sites' };
const SITE_EXTRA_OPTIONS = [ALL_SITES_OPTION];

const mapBranchOption = (item) => ({
  value: item._id || item.id,
  label: item.name || '',
});

const SITE_ICON_ADORNMENT = {
  InputProps: {
    startAdornment: (
      <InputAdornment position="start">
        <Iconify icon="solar:buildings-2-bold-duotone" width={20} sx={{ color: 'text.disabled' }} />
      </InputAdornment>
    ),
  },
};

export function useOwnerBranchFilter() {
  const [branchId, setBranchId] = useState(ALL_BRANCHES_VALUE);

  const onBranchChange = useCallback((nextBranchId) => {
    setBranchId(nextBranchId);
  }, []);

  return { branchId, onBranchChange };
}

// Paginated, searchable Site filter. `value` / `onChange` work with a branch id
// (or ALL_BRANCHES_VALUE); the selected label is kept locally so it still shows
// when that site is not on the first loaded page.
export function OwnerBranchSelect({
  value,
  onChange,
  label = 'Site',
  size = 'small',
  sx = { minWidth: { xs: 1, sm: 260 } },
}) {
  const { organizationId } = useCurrentOrganization();

  const [selectedOption, setSelectedOption] = useState(ALL_SITES_OPTION);

  // Keep the local option in sync when the parent resets / changes the id.
  useEffect(() => {
    if (!value || value === ALL_BRANCHES_VALUE) {
      setSelectedOption(ALL_SITES_OPTION);
      return;
    }
    setSelectedOption((current) =>
      current?.value === value ? current : { value, label: current?.label || '' }
    );
  }, [value]);

  // A site from the previous organization must not stay selected.
  const previousOrganizationIdRef = useRef(organizationId);
  useEffect(() => {
    if (previousOrganizationIdRef.current === organizationId) return;
    previousOrganizationIdRef.current = organizationId;
    setSelectedOption(ALL_SITES_OPTION);
    if (value !== ALL_BRANCHES_VALUE) onChange(ALL_BRANCHES_VALUE);
  }, [organizationId, onChange, value]);

  const handleChange = (option) => {
    const next = option || ALL_SITES_OPTION;
    setSelectedOption(next);
    onChange(next.value);
  };

  return (
    <InfiniteAutocomplete
      key={organizationId || 'no-organization'}
      value={selectedOption}
      onChange={handleChange}
      useQuery={useGetBranchesQuery}
      queryArgs={{ organizationId }}
      mapOption={mapBranchOption}
      extraOptions={SITE_EXTRA_OPTIONS}
      enabled={Boolean(organizationId)}
      disabled={!organizationId}
      label={label}
      placeholder="Search site..."
      size={size}
      disableClearable
      sx={sx}
      textFieldProps={SITE_ICON_ADORNMENT}
    />
  );
}

export function OwnerBranchFilterActions({ value, onChange, children }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      alignItems={{ xs: 'stretch', sm: 'center' }}
    >
      <OwnerBranchSelect value={value} onChange={onChange} />
      {children}
    </Stack>
  );
}
