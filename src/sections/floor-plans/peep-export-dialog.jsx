import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import LoadingButton from '@mui/lab/LoadingButton';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { triggerFileDownload } from 'src/sections/gazettes/utils';
import { selectUser } from 'src/store/slices/userSlice';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { getOwnerOrganizationId } from 'src/sections/branch/utils';
import {
  peepFloorPlanApi,
  useGetPeepExportQuery,
  useLazyGetPeepExportFileQuery,
  useStartPeepExportMutation,
} from 'src/store/Reducer/peep-floor-plan-api';

// ----------------------------------------------------------------------
// PEEP ZIP export
//
// The site list (GET /peep-floor-summary) gives each site `peepExport: { exportId, status }`.
// A click POSTs /peep-exports (never while that site is preparing):
//   - `ready`     → the dialog opens with Download ZIP (GET /file signs a URL)
//   - `preparing` → the "Preparing ZIP…" dialog shows for 3 s and hides; the status is then
//                   checked every 15 s while the page is open. When it is ready the dialog
//                   comes back with Download ZIP.
// The row icon shows the state (preparing / ready / failed). There is no /retry: a failed
// export is generated again with a new POST.
// ----------------------------------------------------------------------

const STATUS_CHECK_INTERVAL_MS = 15000;
// How long the "Preparing ZIP…" dialog stays up before it hides itself.
const PREPARING_VISIBLE_MS = 3000;
const FINISHED = ['ready', 'failed'];
const NOTHING_TO_DOWNLOAD_MESSAGE = 'Nothing to download for this site yet.';

// A request cancelled in the browser (duplicate request, or the caller went away) is not a
// server error, so it is never shown to the user.
const isCancelledRequest = (error) =>
  error?.name === 'ConditionError' ||
  error?.name === 'AbortError' ||
  (error?.status === 'FETCH_ERROR' && /AbortError|aborted/i.test(String(error?.error || '')));

const isNothingToDownload = (error) => {
  const data = error?.data || {};
  return (data.error || data.code || data.errorCode) === 'peep_nothing_to_download';
};

const getErrorMessage = (error, fallback) => error?.data?.message || error?.message || fallback;

// Preparing: the hourglass keeps flipping, so it's clear work is in progress.
const PREPARING_ICON_SX = {
  '@keyframes peepZipHourglass': {
    '0%': { transform: 'rotate(0deg)' },
    '40%, 50%': { transform: 'rotate(180deg)' },
    '90%, 100%': { transform: 'rotate(360deg)' },
  },
  '& svg': { animation: 'peepZipHourglass 2s ease-in-out infinite' },
  '@media (prefers-reduced-motion: reduce)': { '& svg': { animation: 'none' } },
};

/**
 * Look of a ZIP action (row icon or header button).
 *
 * @param {string} status - the tracked export's status, else `peepExport.status` from the list
 * @param {boolean} hasData - false when the site has no PEEP residents (`levels.total === 0`)
 * @param {boolean} blocked - the backend said there is nothing to download (404)
 * @param {boolean} busy - the POST is running
 * @param {'site'|'floor'} target - used in the labels
 */
export function getZipActionState({ status, hasData = true, blocked = false, busy = false, target = 'site' }) {
  const Target = target === 'site' ? 'Site' : 'Floor';
  const download = { icon: 'solar:download-minimalistic-bold', label: `Download ${target} ZIP` };

  if (!hasData || blocked) return { ...download, disabled: true, tooltip: 'No PEEP data to download' };
  if (busy) return { ...download, loading: true, tooltip: `Starting ${target} ZIP…` };

  switch (status) {
    case 'queued':
    case 'preparing':
      return {
        icon: 'solar:hourglass-bold',
        color: 'warning',
        sx: PREPARING_ICON_SX,
        tooltip: "Preparing ZIP… we'll let you know when it's ready",
        label: `Preparing ${target} ZIP…`,
      };
    case 'ready':
      return {
        // Same solid style as the other action icons, in green.
        icon: 'solar:file-download-bold',
        color: 'success',
        tooltip: 'ZIP ready — click to download',
        label: `${Target} ZIP ready`,
      };
    case 'failed':
      return {
        icon: 'solar:danger-triangle-bold',
        color: 'error',
        tooltip: 'ZIP failed — click to try again',
        label: `${Target} ZIP failed`,
      };
    default:
      return { ...download, tooltip: `Download ${target} ZIP` };
  }
}

// ----------------------------------------------------------------------

/**
 * Tracks one export that is being prepared and shows its dialog when needed.
 *
 * - With `autoHide` (export just started) the "Preparing ZIP…" dialog shows for 3 s, then hides;
 *   the first time, a toast says the user will be notified. Reopened by the user (`showSignal`,
 *   or opened to watch an export), it stays until they close it.
 * - The status is checked 15 s after the start (right away with no `initialJob`), then every
 *   15 s while the page is open, until it is ready or failed.
 * - Ready or failed: the dialog opens by itself with Download ZIP, or the failure.
 *
 * Render it only while an export is tracked, with `key={exportId}`. `onClose` ends the tracking.
 */
export function PeepExportDialog({
  organizationId,
  exportId,
  initialJob,
  title = 'PEEP export',
  autoHide = true,
  initiallyVisible = true,
  showSignal = 0,
  onClose,
  onStatusChange,
  onNothingToDownload,
}) {
  // What to show until the first status check: the POST response.
  const [firstCheckDue, setFirstCheckDue] = useState(!initialJob);
  const [visible, setVisible] = useState(initiallyVisible);

  // The first check comes 15 s after the job was started.
  useEffect(() => {
    if (firstCheckDue) return undefined;
    const timer = setTimeout(() => setFirstCheckDue(true), STATUS_CHECK_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [firstCheckDue]);

  const [pollingInterval, setPollingInterval] = useState(STATUS_CHECK_INTERVAL_MS);
  const { data, isError, error: statusError, refetch: refetchStatus } = useGetPeepExportQuery(
    { organizationId, exportId },
    {
      // Not tied to the dialog being visible: checks continue while it is hidden.
      skip: !organizationId || !exportId || !firstCheckDue,
      pollingInterval,
      skipPollingIfUnfocused: true,
    }
  );

  // A cancelled status request is not a failure: the next check simply runs as planned.
  const isStatusError = isError && !isCancelledRequest(statusError);
  const job = (firstCheckDue && data) || initialJob || null;
  const status = job?.status;
  const isFinished = FINISHED.includes(status);

  // Stop checking once the job is finished or the status can't be loaded.
  useEffect(() => {
    setPollingInterval(isFinished || isStatusError ? 0 : STATUS_CHECK_INTERVAL_MS);
  }, [isFinished, isStatusError]);

  // true while the dialog opened by itself: it hides after 3 s.
  // false once the user opened it to check: it stays until they close it.
  const autoHideRef = useRef(autoHide);

  // Hide the preparing dialog. Only when it opened by itself, and only the first time, tell the
  // user the ZIP keeps preparing in the background.
  const visibleRef = useRef(initiallyVisible);
  // Restored after a refresh (starts hidden): the user was already told, so no toast again.
  const backgroundToastShownRef = useRef(!initiallyVisible);
  const hidePreparing = useCallback(() => {
    if (!visibleRef.current) return;
    visibleRef.current = false;
    setVisible(false);
    if (!autoHideRef.current || backgroundToastShownRef.current) return;
    backgroundToastShownRef.current = true;
    toast.info("Preparing your ZIP. We'll notify you when it's ready.");
  }, []);

  const showDialog = useCallback(() => {
    visibleRef.current = true;
    setVisible(true);
  }, []);

  // Preparing: hide after 3 s (only when it opened by itself). Ready, failed or an error: show it.
  const needsUser = isFinished || isStatusError;
  useEffect(() => {
    if (needsUser) {
      showDialog();
      return undefined;
    }
    const timer = setTimeout(() => {
      if (autoHideRef.current) hidePreparing();
    }, PREPARING_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [needsUser, hidePreparing, showDialog]);

  // Reopen when the page asks (the tracked row's icon or header button was clicked). Only a change
  // after mount counts, so a fresh export never starts as "reopened by the user".
  const lastShowSignalRef = useRef(showSignal);
  useEffect(() => {
    if (showSignal === lastShowSignalRef.current) return;
    lastShowSignalRef.current = showSignal;
    autoHideRef.current = false;
    showDialog();
  }, [showSignal, showDialog]);

  // Tell the page the current state, so the row icon can show it.
  const reportedStatus = isStatusError ? 'failed' : status || 'queued';
  useEffect(() => {
    onStatusChange?.(reportedStatus);
  }, [onStatusChange, reportedStatus]);

  // Closing while it's still preparing only hides the dialog; the background checks continue.
  const handleClose = () => {
    if (needsUser) onClose?.();
    else hidePreparing();
  };

  const [getExportFile] = useLazyGetPeepExportFileQuery();
  const downloadingRef = useRef(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    // One download at a time: a second request would be cancelled by RTK Query.
    if (downloadingRef.current) return;
    downloadingRef.current = true;
    setIsDownloading(true);
    try {
      // /file only signs a short-lived URL, so it is asked for each time.
      const file = await getExportFile({ organizationId, exportId }, false).unwrap();
      if (!file?.url) throw new Error('Download link is not available');
      triggerFileDownload(file.url, file.filename || `${title}.zip`);
      toast.success('Download started');
      onClose?.();
    } catch (error) {
      if (isCancelledRequest(error)) return;
      if (isNothingToDownload(error)) {
        onNothingToDownload?.();
        onClose?.();
        return;
      }
      if (error?.status === 409) {
        // Not ready after all: check again, then every 15 s.
        if (firstCheckDue) refetchStatus();
        else setFirstCheckDue(true);
        setPollingInterval(STATUS_CHECK_INTERVAL_MS);
        toast.info('The ZIP is still being prepared');
        return;
      }
      toast.error(getErrorMessage(error, 'Unable to download the ZIP'));
    } finally {
      downloadingRef.current = false;
      setIsDownloading(false);
    }
  };

  const done = Number(job?.done) || 0;
  const total = Number(job?.total) || 0;
  const percent = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : null;

  const renderBody = () => {
    if (isStatusError) {
      return <Alert severity="error">{getErrorMessage(statusError, 'Unable to load the export status.')}</Alert>;
    }

    if (status === 'ready') {
      return (
        <Alert severity="success" icon={<Iconify icon="solar:check-circle-bold" />}>
          Your ZIP is ready to download.
        </Alert>
      );
    }

    if (status === 'failed') {
      return (
        <Alert severity="error">
          {job?.error || job?.message || 'Preparing the ZIP failed. Close this and try again.'}
        </Alert>
      );
    }

    return (
      <Stack spacing={1.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
          <Typography variant="subtitle2">
            {status === 'queued' || !job ? 'Starting…' : 'Preparing ZIP…'}
          </Typography>
          {total > 0 && (
            <Typography variant="caption" color="text.secondary">
              {done} of {total}
            </Typography>
          )}
        </Stack>
        <LinearProgress
          variant={percent == null ? 'indeterminate' : 'determinate'}
          value={percent ?? 0}
          sx={{ height: 8, borderRadius: 1 }}
        />
        <Typography variant="body2" color="text.secondary">
          You&apos;ll be notified when the ZIP is ready.
        </Typography>
      </Stack>
    );
  };

  return (
    <Dialog open={visible} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textTransform: 'capitalize' }}>{title}</DialogTitle>

      <DialogContent>{renderBody()}</DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={handleClose}>
          Close
        </Button>
        {status === 'ready' && (
          <LoadingButton
            variant="contained"
            loading={isDownloading}
            startIcon={<Iconify icon="solar:download-minimalistic-bold" />}
            onClick={handleDownload}
          >
            Download ZIP
          </LoadingButton>
        )}
      </DialogActions>
    </Dialog>
  );
}

// ----------------------------------------------------------------------
// Tracking lives in the dashboard layout (PeepExportProvider), so it survives page changes: the
// status checks keep running and the ready dialog pops up on whatever page the user is on.
// The tracked export is also kept in sessionStorage, so a refresh doesn't lose it.
// ----------------------------------------------------------------------

const PeepExportContext = createContext(null);
const STORAGE_KEY = 'tempy:peep-export';
// Window event asking the provider to show an export's dialog (e.g. a notification was clicked).
const OPEN_EXPORT_EVENT = 'tempy:open-peep-export';

/**
 * Shows the dialog for an export from anywhere, even outside the provider (the notifications
 * drawer sits in the header). The status is checked once, so a ready ZIP shows Download ZIP.
 * @param {{ exportId: string, organizationId?: string, title?: string }} target
 */
export function openPeepExportDialog({ exportId, organizationId, title } = {}) {
  if (!exportId) return;
  window.dispatchEvent(new CustomEvent(OPEN_EXPORT_EVENT, { detail: { exportId, organizationId, title } }));
}

const getUserId = (user) => user?.basicInfo?._id || user?._id || null;

function readStoredExport(userId) {
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    // Only the user who started it gets it back.
    if (stored?.exportId && stored.organizationId && stored.userId === userId) return stored;
  } catch {
    // Unreadable storage: start without a tracked export.
  }
  return null;
}

function writeStoredExport(tracked, userId) {
  try {
    if (tracked && userId) {
      const { key, organizationId, exportId, title } = tracked;
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ key, organizationId, exportId, title, userId }));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage unavailable: tracking still works until the page is refreshed.
  }
}

/**
 * Holds the one tracked PEEP ZIP export for the whole dashboard and renders its dialog.
 * Mounted in DashboardLayout, which stays mounted while the user moves between pages.
 */
export function PeepExportProvider({ children }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const signedIn = Boolean(user?.token);
  const userId = getUserId(user);
  const { organizationId: currentOrgId } = useCurrentOrganization();
  const fallbackOrgId = currentOrgId || getOwnerOrganizationId(user);

  // { key, organizationId, exportId, initialJob, title, autoHide, restored }
  const [tracked, setTracked] = useState(() => {
    const stored = signedIn ? readStoredExport(userId) : null;
    // Restored after a refresh: check right away, and stay hidden until it is ready.
    return stored ? { ...stored, autoHide: true, restored: true } : null;
  });
  const [trackedStatus, setTrackedStatus] = useState(() => (tracked ? 'preparing' : null));
  const [showSignal, setShowSignal] = useState(0);
  const [disabledKeys, setDisabledKeys] = useState(() => new Set());

  useEffect(() => {
    writeStoredExport(tracked, userId);
  }, [tracked, userId]);

  // Logged out (or another user): nothing carries over.
  useEffect(() => {
    if (signedIn) return;
    setTracked(null);
    setTrackedStatus(null);
    setDisabledKeys(new Set());
  }, [signedIn]);

  // One reload of the PEEP list (never a status check per site), so the row icons catch up.
  const refreshList = useCallback(() => {
    dispatch(peepFloorPlanApi.util.invalidateTags(['PeepFloorSummary']));
  }, [dispatch]);

  const markNothingToDownload = useCallback((key) => {
    toast.error(NOTHING_TO_DOWNLOAD_MESSAGE);
    if (key) setDisabledKeys((prev) => new Set(prev).add(key));
  }, []);

  const track = useCallback((next) => {
    setTrackedStatus(next.initialJob?.status || 'preparing');
    setTracked(next);
  }, []);

  const reopen = useCallback(() => setShowSignal((n) => n + 1), []);

  // Tracking ends: after a download, or closing the ready / failed dialog.
  const stopTracking = useCallback(() => {
    setTracked(null);
    setTrackedStatus(null);
    refreshList();
  }, [refreshList]);

  // A notification (or anything else) asked to show an export: show it, checking its status once.
  const trackedExportId = tracked?.exportId ?? null;
  useEffect(() => {
    const handleOpen = (event) => {
      const { exportId, organizationId, title } = event.detail || {};
      if (!exportId) return;
      if (String(exportId) === String(trackedExportId)) {
        reopen();
        return;
      }
      const orgId = organizationId || fallbackOrgId;
      if (!orgId) return;
      track({ key: null, organizationId: orgId, exportId, title: title || 'PEEP export', autoHide: false });
    };
    window.addEventListener(OPEN_EXPORT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EXPORT_EVENT, handleOpen);
  }, [fallbackOrgId, reopen, track, trackedExportId]);

  const trackedKey = tracked?.key ?? null;
  const handleNothingToDownload = useCallback(
    () => markNothingToDownload(trackedKey),
    [markNothingToDownload, trackedKey]
  );

  const value = useMemo(
    () => ({
      track,
      reopen,
      stopTracking,
      refreshList,
      markNothingToDownload,
      trackedKey,
      trackedStatus: tracked ? trackedStatus : null,
      disabledKeys,
    }),
    [disabledKeys, markNothingToDownload, refreshList, reopen, stopTracking, track, tracked, trackedKey, trackedStatus]
  );

  return (
    <PeepExportContext.Provider value={value}>
      {children}
      {tracked && (
        <PeepExportDialog
          key={tracked.exportId}
          organizationId={tracked.organizationId}
          exportId={tracked.exportId}
          initialJob={tracked.initialJob}
          title={tracked.title}
          autoHide={tracked.autoHide ?? true}
          initiallyVisible={!tracked.restored}
          showSignal={showSignal}
          onClose={stopTracking}
          onStatusChange={setTrackedStatus}
          onNothingToDownload={handleNothingToDownload}
        />
      )}
    </PeepExportContext.Provider>
  );
}

// ----------------------------------------------------------------------

/**
 * Click logic for ZIP actions, shared by the all-sites table and the site page. Needs
 * PeepExportProvider above it (DashboardLayout). Keys are global: `site:<branchId>`, `floor:<floorPlanId>`.
 *
 * `startExport({ key, branchId, floorPlanId, title, peepExport })`:
 *   - this target is already tracked (and not failed) → reopens its dialog, no POST
 *   - the list says it is `preparing` → tracks that export and opens its dialog, no POST
 *   - otherwise POSTs: `ready` → dialog with Download ZIP; `preparing` → tracks it (dialog for 3 s)
 *   - 404 `peep_nothing_to_download` → toast, and `key` is added to `disabledKeys`
 *
 * @param {string} organizationId
 * @param {object} options
 * @param {string} options.notifiedExportId - from a notification link (`?exportId=`): tracks that export
 * @param {Function} options.onNotifiedTracked - called once it is tracked (e.g. to drop the URL param)
 * @returns {{ startExport, busyKey, trackedKey, trackedStatus, disabledKeys }}
 */
export function usePeepZipExport(organizationId, { notifiedExportId, onNotifiedTracked } = {}) {
  const context = useContext(PeepExportContext);
  if (!context) throw new Error('usePeepZipExport must be used inside PeepExportProvider');
  const { track, reopen, refreshList, markNothingToDownload, trackedKey, trackedStatus, disabledKeys } = context;

  const [startPeepExport] = useStartPeepExportMutation();
  const busyRef = useRef(false);
  const [busyKey, setBusyKey] = useState(null);

  // A notification link: watch that export (the provider shows its dialog), then drop the param.
  const onNotifiedTrackedRef = useRef(onNotifiedTracked);
  onNotifiedTrackedRef.current = onNotifiedTracked;
  useEffect(() => {
    if (!notifiedExportId || !organizationId) return;
    track({ key: null, organizationId, exportId: notifiedExportId, title: 'PEEP export', autoHide: false });
    onNotifiedTrackedRef.current?.();
  }, [notifiedExportId, organizationId, track]);

  const startExport = useCallback(
    async ({ key, branchId, floorPlanId, title, peepExport }) => {
      if (busyRef.current) return;

      // Already tracked: show its dialog again (a failed one is generated again below).
      if (trackedKey === key && trackedStatus && trackedStatus !== 'failed') {
        reopen();
        return;
      }

      // Already being prepared: watch it, never start a second one.
      if (peepExport?.status === 'preparing' && peepExport.exportId) {
        track({ key, organizationId, exportId: peepExport.exportId, title, autoHide: false });
        return;
      }

      busyRef.current = true;
      setBusyKey(key);
      try {
        const job = await startPeepExport({ organizationId, branchId, floorPlanId }).unwrap();
        const exportId = job?.exportId;
        if (!exportId) throw new Error('The export could not be started');

        if (job.status === 'failed') {
          toast.error(job.error || job.message || 'Preparing the ZIP failed');
        } else {
          // `ready` (data unchanged): the dialog opens with Download ZIP.
          // `preparing`: the dialog shows for 3 s, then the status is checked every 15 s.
          track({ key, organizationId, exportId, initialJob: job, title, autoHide: true });
        }
        refreshList();
      } catch (error) {
        if (isCancelledRequest(error)) return;
        if (isNothingToDownload(error)) {
          markNothingToDownload(key);
        } else {
          toast.error(getErrorMessage(error, 'Unable to download the ZIP'));
        }
      } finally {
        busyRef.current = false;
        setBusyKey(null);
      }
    },
    [markNothingToDownload, organizationId, refreshList, reopen, startPeepExport, track, trackedKey, trackedStatus]
  );

  return { startExport, busyKey, trackedKey, trackedStatus, disabledKeys };
}
