import { useCallback, useMemo, useState } from 'react';

import { useBoolean } from 'src/hooks/use-boolean';

import { toast } from 'src/components/snackbar';

import {
  useRejectShiftClaimMutation,
  useApproveShiftClaimMutation,
} from 'src/store/Reducer/shift-claims-api';

// ----------------------------------------------------------------------
// Shared approve + reject behaviour for the shift-claim list and detail screens —
// keeps the mutations + confirmation logic in one place. Reject sends an optional
// decision note.
// ----------------------------------------------------------------------

export function useShiftClaimActions({ organizationId, onChanged } = {}) {
  const confirm = useBoolean();
  const [pending, setPending] = useState(null); // { mode: 'approve' | 'reject', row }
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [approveShiftClaim] = useApproveShiftClaimMutation();
  const [rejectShiftClaim] = useRejectShiftClaimMutation();

  const ask = useCallback(
    (mode) => (row) => {
      setPending({ mode, row });
      confirm.onTrue();
    },
    [confirm]
  );

  const askApprove = useMemo(() => ask('approve'), [ask]);
  const askReject = useMemo(() => ask('reject'), [ask]);

  const closeConfirm = useCallback(() => {
    confirm.onFalse();
    setPending(null);
  }, [confirm]);

  const onConfirm = useCallback(
    async (decisionNote) => {
      if (!pending) return;

      const { mode, row } = pending;
      const isReject = mode === 'reject';

      setIsSubmitting(true);
      try {
        const activeOrgId =
          organizationId ||
          (typeof row.organizationId === 'object' ? row.organizationId?._id : row.organizationId);

        const args = { shiftClaimId: row._id, organizationId: activeOrgId };

        const res = isReject
          ? await rejectShiftClaim({ ...args, decisionNote }).unwrap()
          : await approveShiftClaim(args).unwrap();

        toast.success(
          res?.message ||
            (isReject ? 'Shift claim rejected successfully.' : 'Shift claim approved successfully.')
        );
        onChanged?.(res?.data || res);
        closeConfirm();
      } catch (error) {
        if (!error?.status) {
          toast.error(
            error?.data?.message ||
              error?.message ||
              (isReject ? 'Could not reject the shift claim.' : 'Could not approve the shift claim.')
          );
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [pending, organizationId, approveShiftClaim, rejectShiftClaim, onChanged, closeConfirm]
  );

  const confirmProps = useMemo(
    () => ({
      open: confirm.value,
      onClose: closeConfirm,
      onConfirm,
      loading: isSubmitting,
      mode: pending?.mode,
      claim: pending?.row,
    }),
    [confirm.value, closeConfirm, onConfirm, isSubmitting, pending]
  );

  return { askApprove, askReject, confirmProps };
}
