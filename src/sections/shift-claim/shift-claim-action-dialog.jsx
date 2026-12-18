import { useEffect, useState } from 'react';

import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { fDateTime } from 'src/utils/format-time';

import { ConfirmDialog } from 'src/components/custom-dialog';

import { getShiftClaimStaffName } from './utils';

// ----------------------------------------------------------------------
// Thin wrapper over the shared <ConfirmDialog> for approving or rejecting a shift
// claim. Driven by `confirmProps` from `useShiftClaimActions`. Reject collects an
// optional reason (sent as `decisionNote`).
// ----------------------------------------------------------------------

export function ShiftClaimActionDialog({ open, mode = 'approve', onClose, onConfirm, loading, claim }) {
  const isReject = mode === 'reject';
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) setNote('');
  }, [open]);

  const summary = claim ? (
    <>
      <strong style={{ textTransform: 'capitalize' }}>{getShiftClaimStaffName(claim)}</strong> for the{' '}
      <strong style={{ textTransform: 'capitalize' }}>{claim.branch?.name || '—'}</strong> shift on{' '}
      {fDateTime(claim.shift?.startsAt || claim.startsAt)}?
    </>
  ) : null;

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={isReject ? 'Reject shift claim' : 'Approve shift claim'}
      content={
        claim ? (
          isReject ? (
            <>
              Reject {summary}
              <TextField
                autoFocus
                fullWidth
                multiline
                rows={3}
                label="Reason (optional)"
                placeholder="e.g. Shift already covered"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                sx={{ mt: 2 }}
              />
            </>
          ) : (
            <>Approve {summary}</>
          )
        ) : null
      }
      action={
        <LoadingButton
          variant="contained"
          color={isReject ? 'error' : 'success'}
          loading={loading}
          onClick={() => onConfirm(note.trim())}
        >
          {isReject ? 'Reject' : 'Approve'}
        </LoadingButton>
      }
    />
  );
}
