import { useEffect, useState } from 'react';

import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { ConfirmDialog } from 'src/components/custom-dialog';

// ----------------------------------------------------------------------
// Accept / send back a staff evidence request. Driven by `dialogProps` from
// `useEvidenceReviewActions`. Notes are optional in both modes.
// ----------------------------------------------------------------------

export function EvidenceReviewDialog({ open, mode = 'accept', onClose, onConfirm, loading, evidence }) {
  const isSendBack = mode === 'sendBack';
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) setNotes('');
  }, [open]);

  const staffName = evidence?.staff?.name || 'this staff member';
  const requirementName = evidence?.requirement?.name;

  return (
    <ConfirmDialog
      open={open}
      onClose={loading ? undefined : onClose}
      title={isSendBack ? 'Send back evidence' : 'Accept evidence'}
      content={
        evidence ? (
          <>
            {isSendBack ? 'Send back' : 'Accept'} the evidence from <strong>{staffName}</strong>
            {requirementName ? (
              <>
                {' '}
                for <strong>{requirementName}</strong>
              </>
            ) : null}
            ?
            <TextField
              autoFocus
              fullWidth
              multiline
              rows={3}
              label="Notes (optional)"
              placeholder={isSendBack ? 'e.g. Certificate is unreadable' : 'e.g. Certificate verified'}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              sx={{ mt: 2 }}
            />
          </>
        ) : null
      }
      action={
        <LoadingButton
          variant="contained"
          color={isSendBack ? 'error' : 'success'}
          loading={loading}
          onClick={() => onConfirm(notes.trim())}
        >
          {isSendBack ? 'Send back' : 'Accept'}
        </LoadingButton>
      }
    />
  );
}
