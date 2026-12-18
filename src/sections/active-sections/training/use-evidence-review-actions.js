import { useCallback, useMemo, useState } from 'react';

import { useBoolean } from 'src/hooks/use-boolean';

import { toast } from 'src/components/snackbar';

import { useReviewEvidenceRequestMutation } from 'src/store/Reducer/assignments-api';

// ----------------------------------------------------------------------
// Accept / send back behaviour for the Training Evidence list.
// decision: "accept" | "sendBack"; notes are optional.
// ----------------------------------------------------------------------

export function useEvidenceReviewActions({ organizationId } = {}) {
  const confirm = useBoolean();
  const [pending, setPending] = useState(null); // { mode: 'accept' | 'sendBack', row }

  const [reviewEvidence, { isLoading }] = useReviewEvidenceRequestMutation();

  const ask = useCallback(
    (mode) => (row) => {
      setPending({ mode, row });
      confirm.onTrue();
    },
    [confirm]
  );

  const askAccept = useMemo(() => ask('accept'), [ask]);
  const askSendBack = useMemo(() => ask('sendBack'), [ask]);

  const closeConfirm = useCallback(() => {
    confirm.onFalse();
    setPending(null);
  }, [confirm]);

  const onConfirm = useCallback(
    async (notes) => {
      if (!pending?.row?._id || !organizationId) return;

      const { mode, row } = pending;
      const isSendBack = mode === 'sendBack';

      try {
        const res = await reviewEvidence({
          organizationId,
          evidenceRequestId: row._id,
          decision: mode,
          notes,
        }).unwrap();

        toast.success(
          res?.message || (isSendBack ? 'Evidence sent back to the staff member.' : 'Evidence accepted.')
        );
        closeConfirm();
      } catch (error) {
        // API errors are already toasted by the base query.
        if (!error?.status) {
          toast.error(
            error?.message ||
              (isSendBack ? 'Could not send back the evidence.' : 'Could not accept the evidence.')
          );
        }
      }
    },
    [pending, organizationId, reviewEvidence, closeConfirm]
  );

  const dialogProps = useMemo(
    () => ({
      open: confirm.value,
      onClose: closeConfirm,
      onConfirm,
      loading: isLoading,
      mode: pending?.mode,
      evidence: pending?.row,
    }),
    [confirm.value, closeConfirm, onConfirm, isLoading, pending]
  );

  return { askAccept, askSendBack, dialogProps };
}
