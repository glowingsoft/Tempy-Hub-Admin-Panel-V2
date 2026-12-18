import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormHelperText from '@mui/material/FormHelperText';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import LoadingButton from '@mui/lab/LoadingButton';

import { fDateTime } from 'src/utils/format-time';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';
import { useGetMyShiftsQuery } from 'src/store/Reducer/shifts-api';

// ----------------------------------------------------------------------

const SHIFTS_ERROR_MESSAGE =
  'Unable to load shifts for this date. Close this window and try again.';

const SHIFTS_LIMIT = 100;

const mapShiftOption = (shift) => {
  const times = [fDateTime(shift.startsAt), fDateTime(shift.endsAt)].filter(Boolean).join(' - ');
  return {
    value: String(shift._id || shift.id || ''),
    label: shift.branch?.name ? `${times} (${shift.branch.name})` : times,
  };
};

// Returns '' for incomplete dates, including half-typed years such as 0002.
const toDateParam = (value) => {
  const date = value ? dayjs(value) : null;
  return date?.isValid() && date.year() >= 1900 ? date.format('YYYY-MM-DD') : '';
};

// ----------------------------------------------------------------------

export function StaffReportSicknessDialog({ open, onClose, onSubmit }) {
  const { organizationId } = useCurrentOrganization();

  // By default, no date is selected
  const [startDate, setStartDate] = useState(null);
  const selectedDate = toDateParam(startDate);

  // `page` and `limit` match the autocomplete's first request so both share one API call.
  const {
    currentData: shiftsData,
    isFetching: isShiftsLoading,
    isError: isShiftsError,
  } = useGetMyShiftsQuery(
    { organizationId, date: selectedDate, page: 1, limit: SHIFTS_LIMIT },
    { skip: !open || !organizationId || !selectedDate, refetchOnMountOrArgChange: true }
  );

  // The API can return shifts from other dates, so drop any that don't start on the selected one.
  // The autocomplete ignores rows mapped to null.
  const mapOption = useCallback(
    (shift) => (toDateParam(shift?.startsAt) === selectedDate ? mapShiftOption(shift) : null),
    [selectedDate]
  );

  const shiftOptions = useMemo(
    () => (isShiftsError ? [] : (shiftsData?.data ?? []).map(mapOption).filter(Boolean)),
    [isShiftsError, mapOption, shiftsData]
  );

  const [shift, setShift] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset on close so reopening never requests shifts for the previous date
  useEffect(() => {
    if (!open) {
      setStartDate(null);
      setShift(null);
      setReason('');
      setError('');
      setFieldErrors({});
    }
  }, [open]);

  const handleDateChange = (newDate) => {
    setStartDate(newDate);
    setFieldErrors((prev) => ({ ...prev, startDate: '', shiftId: '' }));
    setError('');

    // Re-picking the same date sends no new request, so keep its selected shift
    if (toDateParam(newDate) !== selectedDate) {
      setShift(null);
    }
  };

  const handleShiftChange = (newShift) => {
    setShift(newShift);
    setFieldErrors((prev) => ({ ...prev, shiftId: '' }));
    setError('');
  };

  const handleReasonChange = (event) => {
    setReason(event.target.value);
    setFieldErrors((prev) => ({ ...prev, reason: '' }));
    setError('');
  };

  const noShiftMessage = selectedDate
    ? `No shift available for ${dayjs(selectedDate).format('DD MMM YYYY')}.`
    : '';

  const handleSubmit = async () => {
    if (isShiftsLoading) return;

    let shiftError = '';
    if (!selectedDate) {
      shiftError = '';
    } else if (isShiftsError) {
      shiftError = SHIFTS_ERROR_MESSAGE;
    } else if (shiftOptions.length === 0) {
      shiftError = noShiftMessage;
    } else if (!shift?.value) {
      shiftError = 'Please select the shift you are reporting sick for.';
    }

    const nextErrors = {
      startDate: selectedDate ? '' : 'Please select a start date.',
      shiftId: shiftError,
      reason: reason.trim() ? '' : 'Reason is required.',
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setFieldErrors(nextErrors);
      setError('');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        startDate: selectedDate,
        shiftId: shift.value,
        reason: reason.trim(),
      });
      onClose();
    } catch (submitError) {
      setError(
        submitError?.data?.message ||
          submitError?.message ||
          'Unable to report sickness. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isShiftDisabled = !selectedDate || isShiftsLoading || isShiftsError;

  // Only errors show under the field; "no shift available" shows inside the dropdown
  const shiftErrorText = fieldErrors.shiftId || (isShiftsError ? SHIFTS_ERROR_MESSAGE : '');

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>Report Sickness</DialogTitle>

      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Notify your management team of sickness absence for a scheduled shift.
          </Typography>

          <DatePicker
            label="Start date"
            value={startDate}
            onChange={handleDateChange}
            slotProps={{
              textField: {
                fullWidth: true,
                required: true,
                error: Boolean(fieldErrors.startDate),
                helperText: fieldErrors.startDate || 'The date your sickness absence begins',
              },
            }}
          />

          <InfiniteAutocomplete
            // Remounts once the date's shifts load, which opens the dropdown
            key={`${selectedDate || 'no-date'}-${isShiftDisabled ? 'disabled' : 'ready'}`}
            openOnMount={!isShiftDisabled}
            label="Shift *"
            placeholder="Search shift..."
            value={shift}
            onChange={handleShiftChange}
            useQuery={useGetMyShiftsQuery}
            queryArgs={{ organizationId, date: selectedDate }}
            limit={SHIFTS_LIMIT}
            mapOption={mapOption}
            renderOption={(props, option) => (
              <li {...props} key={option.value}>
                <Typography variant="body2">{option.label}</Typography>
              </li>
            )}
            enabled={open && Boolean(organizationId) && Boolean(selectedDate)}
            disabled={isShiftDisabled}
            error={Boolean(shiftErrorText)}
            helperText={shiftErrorText}
            noOptionsText={shiftOptions.length === 0 ? noShiftMessage : 'No results found'}
          />

          <TextField
            label="Reason"
            placeholder="e.g. Flu, fever, unwell, medical appointment..."
            value={reason}
            onChange={handleReasonChange}
            required
            error={Boolean(fieldErrors.reason)}
            helperText={fieldErrors.reason}
            multiline
            minRows={3}
            fullWidth
          />

          {error && <FormHelperText error>{error}</FormHelperText>}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <LoadingButton
          color="error"
          variant="contained"
          onClick={handleSubmit}
          loading={isSubmitting}
          disabled={isShiftsLoading}
        >
          Report Sickness
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}

StaffReportSicknessDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  onSubmit: PropTypes.func,
};
