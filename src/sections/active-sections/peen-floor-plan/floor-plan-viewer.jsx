import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';
import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';
import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { useGetResidentsQuery } from 'src/store/Reducer/residents-api';
import { convertPdfToImage } from 'src/utils/pdf-to-image';

import { FloorPlanPin } from './floor-plan-pin';

const isPlaceholderImageUrl = (url) =>
  typeof url === 'string' && /no[-_ ]?image|placeholder/i.test(url);

export function FloorPlanViewer({
  floorPlan,
  pins = [],
  residentsById = {},
  placementMode = false,
  selectedResidentId = '',
  residents = [],
  organizationId,
  branchId,
  floorPlanId,
  onResidentChange = () => {},
  onPlanClick = () => {},
  onPinClick = () => {},
  onPinMove = () => {},
  onDeletePin = () => {},
  isDeletingPin = false,
  loading = false,
  showEmptyWhenMissing = false,
  pinPlacementDisabled = false,
  pinPlacementBusy = false,
}) {
  const [imgError, setImgError] = useState(false);
  const [naturalAspectRatio, setNaturalAspectRatio] = useState(null);
  const containerRef = useRef(null);
  const [draggingPin, setDraggingPin] = useState(null);

  const handlePinDragMove = useCallback((pin, clientX, clientY) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = Math.max(0.01, Math.min(0.99, (clientX - rect.left) / rect.width));
    const y = Math.max(0.01, Math.min(0.99, (clientY - rect.top) / rect.height));

    setDraggingPin({ id: pin.id, x, y });
  }, []);

  const handlePinDragEnd = useCallback(
    (pin, clientX, clientY) => {
      setDraggingPin(null);
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = Math.max(0.01, Math.min(0.99, (clientX - rect.left) / rect.width));
      const y = Math.max(0.01, Math.min(0.99, (clientY - rect.top) / rect.height));

      if (onPinMove) {
        onPinMove({ pin, x, y, initialX: pin.x, initialY: pin.y });
      }
    },
    [onPinMove]
  );

  const handlePinDragCancel = useCallback(() => {
    setDraggingPin(null);
  }, []);

  const renderedPins = useMemo(() => {
    if (!draggingPin) return pins;
    return pins.map((p) =>
      p.id === draggingPin.id ? { ...p, x: draggingPin.x, y: draggingPin.y } : p
    );
  }, [pins, draggingPin]);
  const selectedResident = residentsById?.[selectedResidentId];
  const selectedPin = pins.find(
    (pin) => pin.residentId === selectedResidentId && pin.apiPinId
  );
  const residentOptions = residents.map((resident) => mapResidentOption(resident, pins));
  const mapResidentRecordOption = useCallback(
    (resident) => mapResidentQueryOption(resident, pins),
    [pins]
  );
  const handleResidentChange = useCallback(
    (option) => onResidentChange(option),
    [onResidentChange]
  );
  const selectedResidentOption = selectedResident
    ? mapResidentOption(selectedResident, pins)
    : null;

  useEffect(() => {
    setImgError(false);
    setNaturalAspectRatio(null);
  }, [floorPlan?.imageUrl]);

  const hasValidImage = Boolean(
    floorPlan?.imageUrl && !imgError && !isPlaceholderImageUrl(floorPlan.imageUrl)
  );
  const hasPdf = Boolean(floorPlan?.url || floorPlan?.file);
  const hasPreviewMedia = Boolean(floorPlan && (hasValidImage || hasPdf));

  const handleClick = (event) => {
    if (!placementMode || !hasPreviewMedia || pinPlacementDisabled || pinPlacementBusy) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    onPlanClick({
      x: Math.max(0, Math.min(1, x)),
      y: Math.max(0, Math.min(1, y)),
    });
  };

  return (
    <Card
      sx={{
        minWidth: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ sm: 'center' }}
        sx={{ p: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 1.5 }}
      >
        <InfiniteAutocomplete
          key={`${organizationId || 'no-organization'}-${branchId || 'no-branch'}-${floorPlanId || 'mock'}`}
          value={selectedResidentOption}
          onChange={handleResidentChange}
          useQuery={useGetResidentsQuery}
          queryArgs={{ organizationId, branchId }}
          mapOption={mapResidentRecordOption}
          extraOptions={residentOptions}
          enabled={Boolean(hasPreviewMedia && floorPlanId && organizationId && branchId)}
          disabled={!hasPreviewMedia || pinPlacementDisabled}
          limit={100}
          label="Room / resident"
          placeholder="Select a resident"
          sx={{
            width: {
              xs: '100%',
              sm: selectedResidentOption
                ? Math.max(255, selectedResidentOption.label.length * 8 + 80)
                : 255,
            },
            minWidth: { xs: '100%', sm: 255 },
            maxWidth: '100%',
          }}
        />

        {selectedResident && (() => {
          const normalizedPeepLevel = String(selectedResident.peepLevel || '').trim().toLowerCase();
          const peepColor =
            normalizedPeepLevel === 'high'
              ? 'error'
              : normalizedPeepLevel === 'medium'
              ? 'warning'
              : 'success';

          return (
            <Label
              variant="soft"
              color={peepColor}
              sx={{
                textTransform: 'capitalize',
                fontWeight: 700,
                height: 32,
                px: 1.5,
                fontSize: 12,
                borderRadius: 1,
              }}
            >
              PEEP: {normalizedPeepLevel || 'low'}
            </Label>
          );
        })()}

        {pinPlacementBusy && (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'info.main' }}>
            <CircularProgress size={16} color="inherit" />
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              Saving pin...
            </Typography>
          </Stack>
        )}

        {floorPlanId && selectedPin && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            disabled={isDeletingPin}
            startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
            onClick={() => onDeletePin(selectedPin)}
            sx={{ height: 40, fontWeight: 700, textTransform: 'none' }}
          >
            Delete pin
          </Button>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ ml: { sm: 'auto' } }}>
          Pin colour follows the resident&apos;s current PEEP level.
        </Typography>
      </Stack>

      <Box>
        {loading ? (
          <Box sx={{ minHeight: 360, display: 'grid', placeItems: 'center', p: 4 }}>
            <CircularProgress size={32} />
          </Box>
        ) : !floorPlan ? (
          <Box sx={{ minHeight: 360, display: 'grid', placeItems: 'center', p: 4, bgcolor: 'grey.50', textAlign: 'center' }}>
            <Stack spacing={1} alignItems="center">
              <Typography variant="subtitle1">
                {showEmptyWhenMissing ? 'Floor plan not found' : 'No floor plan uploaded'}
              </Typography>
              {!showEmptyWhenMissing && (
                <Typography variant="body2" color="text.secondary">
                  Add PEEP records now. Upload a PDF when the plan is available to place room pins.
                </Typography>
              )}
            </Stack>
          </Box>
        ) : (
          <Box
            ref={containerRef}
            sx={{
              position: 'relative',
              width: 1,
              aspectRatio: floorPlan.aspectRatio ? `${floorPlan.aspectRatio}` : naturalAspectRatio ? `${naturalAspectRatio}` : '1.55',
              bgcolor: 'common.white',
              boxShadow: (theme) => theme.customShadows?.z8,
              overflow: 'hidden',
            }}
          >
            {hasValidImage ? (
              <Box
                component="img"
                src={floorPlan.imageUrl}
                alt={floorPlan.fileName || 'Floor Plan'}
                onLoad={(event) => {
                  const { naturalWidth, naturalHeight } = event.currentTarget;
                  if (naturalWidth && naturalHeight) {
                    setNaturalAspectRatio(naturalWidth / naturalHeight);
                  }
                }}
                onError={() => setImgError(true)}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  width: 1,
                  height: 1,
                  objectFit: 'contain',
                  bgcolor: 'common.white',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              />
            ) : hasPdf ? (
              <PdfImageFallback plan={floorPlan} />
            ) : showEmptyWhenMissing ? (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'grid',
                  placeItems: 'center',
                  p: 3,
                  bgcolor: 'grey.50',
                  textAlign: 'center',
                }}
              >
                <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
                  No PDF or image available.
                </Typography>
              </Box>
            ) : (
              <FloorPlanDrawing />
            )}

            <Box
              onClick={handleClick}
              sx={{
                position: 'absolute',
                inset: 0,
                cursor:
                  placementMode && hasPreviewMedia && !pinPlacementDisabled && !pinPlacementBusy
                    ? 'crosshair'
                    : 'default',
                pointerEvents:
                  placementMode && hasPreviewMedia && !pinPlacementDisabled && !pinPlacementBusy
                    ? 'auto'
                    : 'none',
              }}
            />
            {renderedPins.map((pin) => {
              const resident = residentsById[pin.residentId];

              if (!resident) return null;

              return (
                <FloorPlanPin
                  key={pin.id}
                  pin={pin}
                  resident={resident}
                  isSelected={pin.residentId === selectedResidentId}
                  canDrag={!pinPlacementDisabled && !pinPlacementBusy}
                  onDragMove={handlePinDragMove}
                  onDragEnd={handlePinDragEnd}
                  onDragCancel={handlePinDragCancel}
                  onClick={(event) => {
                    event.stopPropagation();
                    onPinClick(resident);
                  }}
                />
              );
            })}
          </Box>
        )}
      </Box>
    </Card>
  );
}

function capitalizeWords(str) {
  if (!str) return '';
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
}

function mapResidentOption(resident, pins) {
  const id = String(resident.id);
  const isPinned = pins.some((pin) => pin.residentId === id);
  const resName = capitalizeWords(resident.name || '');

  return {
    value: id,
    label: `Room ${resident.roomNumber || '—'} - ${resName || '—'}${isPinned ? ' (pinned)' : ''}`,
    resident: { ...resident, name: resName || resident.name },
  };
}

export function mapBranchResident(resident) {
  if (!resident || typeof resident !== 'object') return null;

  const rawId = resident._id || resident.id;
  if (!rawId) return null;

  const id = String(rawId);
  const fullName = `${resident.firstName || ''} ${resident.lastName || ''}`.trim();
  const peepRecord =
    (resident.peep && typeof resident.peep === 'object' ? resident.peep : null) ||
    (resident.peepRecord && typeof resident.peepRecord === 'object' ? resident.peepRecord : null);

  return {
    ...resident,
    id,
    residentId: id,
    peepRecordId: resident.peepRecordId || peepRecord?._id || peepRecord?.id || null,
    name: resident.name || fullName || '—',
    email: resident.email || '',
    image: resident.photoUrl || resident.avatar || resident.imageUrl || resident.image || '',
    roomNumber: resident.roomNumber || resident.room?.number || resident.room || '—',
    peepLevel: String(
      peepRecord?.peepLevel ||
        peepRecord?.level ||
        resident.peepLevel ||
        resident.careLevel ||
        'low'
    )
      .trim()
      .toLowerCase(),
    peepSummary: peepRecord?.supportNeeds || resident.peepSummary || '',
  };
}

function mapResidentQueryOption(resident, pins) {
  const mapped = mapBranchResident(resident);
  if (!mapped) return null;
  return mapResidentOption(mapped, pins);
}

export function PdfImageFallback({ plan, onConverted }) {
  const [imgUrl, setImgUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const target = plan?.file || plan?.url;
    setImgUrl(null);
    setRenderError(false);

    if (!target) {
      setLoading(false);
      return;
    }

    setLoading(true);
    convertPdfToImage(target)
      .then((res) => {
        if (isMounted) {
          const resolved = res.imageUrl || res.dataUrl;
          setImgUrl(resolved);
          setLoading(false);
          if (onConverted) onConverted(res);
        }
      })
      .catch((err) => {
        console.warn('Failed converting PDF to image in fallback:', err);
        if (isMounted) {
          setRenderError(true);
          setLoading(false);
          toast.error(
            'Unable to display this floor plan PDF. Verify the file URL and S3 CORS configuration.'
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, [plan?.url, plan?.file, onConverted]);

  if (loading) {
    return (
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'grey.50',
          gap: 1.5,
        }}
      >
        <CircularProgress size={32} />
        <Typography variant="caption" color="text.secondary">
          Rendering floor plan image...
        </Typography>
      </Box>
    );
  }

  if (imgUrl) {
    return (
      <Box
        component="img"
        src={imgUrl}
        alt={plan?.fileName || 'Floor Plan'}
        sx={{
          position: 'absolute',
          inset: 0,
          width: 1,
          height: 1,
          objectFit: 'contain',
          bgcolor: 'common.white',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
    );
  }

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        p: 3,
        bgcolor: 'grey.50',
        textAlign: 'center',
      }}
    >
      <Typography variant="body2" color={renderError ? 'error.main' : 'text.secondary'}>
        {renderError ? 'Unable to render this floor plan PDF.' : 'No floor plan preview available.'}
      </Typography>
    </Box>
  );
}

export function FloorPlanDrawing() {
  return (
    <svg viewBox="0 0 1000 690" width="100%" height="100%" preserveAspectRatio="none">
      <rect x="70" y="50" width="860" height="590" fill="#fff" stroke="#202124" strokeWidth="7" />

      {/* Rooms */}
      <rect x="80" y="60" width="210" height="210" fill="#fff" stroke="#333" strokeWidth="4" />
      <rect x="290" y="60" width="210" height="210" fill="#fff" stroke="#333" strokeWidth="4" />
      <rect x="500" y="60" width="210" height="210" fill="#fff" stroke="#333" strokeWidth="4" />
      <rect x="710" y="60" width="210" height="210" fill="#fff" stroke="#333" strokeWidth="4" />

      <rect x="80" y="390" width="210" height="240" fill="#fff" stroke="#333" strokeWidth="4" />
      <rect x="710" y="390" width="210" height="240" fill="#fff" stroke="#333" strokeWidth="4" />

      {/* Central corridor */}
      <rect x="290" y="270" width="420" height="120" fill="#fafafa" stroke="#333" strokeWidth="4" />

      {/* Stair */}
      <rect x="420" y="390" width="160" height="180" fill="#fafafa" stroke="#333" strokeWidth="4" />

      {[0, 1, 2, 3, 4, 5].map((index) => (
        <line key={index} x1={440} y1={410 + index * 25} x2={560} y2={410 + index * 25} stroke="#777" strokeWidth="2" />
      ))}

      {/* Room labels */}
      <text x="185" y="155" textAnchor="middle" fontSize="28" fontWeight="600">
        101
      </text>

      <text x="395" y="155" textAnchor="middle" fontSize="28" fontWeight="600">
        102
      </text>

      <text x="605" y="155" textAnchor="middle" fontSize="28" fontWeight="600">
        103
      </text>

      <text x="815" y="155" textAnchor="middle" fontSize="28" fontWeight="600">
        104
      </text>

      <text x="185" y="510" textAnchor="middle" fontSize="28" fontWeight="600">
        105
      </text>

      <text x="815" y="510" textAnchor="middle" fontSize="28" fontWeight="600">
        106
      </text>
    </svg>
  );
}