import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { HexColorPicker } from 'react-colorful';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

import { varAlpha } from 'src/theme/styles';

import { CustomPopover, usePopover } from '../custom-popover';

// ----------------------------------------------------------------------

/** '1F3A5F' | '#1f3a5f' | '#fff' -> '#1f3a5f' | '#ffffff'; anything else -> ''. */
export function normalizeHexColor(input) {
  const raw = String(input || '')
    .trim()
    .replace(/^#/, '')
    .toLowerCase();

  if (/^[0-9a-f]{3}$/.test(raw)) {
    return `#${raw
      .split('')
      .map((char) => char + char)
      .join('')}`;
  }

  return /^[0-9a-f]{6}$/.test(raw) ? `#${raw}` : '';
}

const stripHash = (value) => String(value || '').replace(/^#/, '');

/**
 * Pick any colour: a swatch that opens a full colour picker, plus a hex text field.
 * `onChange` only ever receives a valid lowercase `#rrggbb` value.
 */
export function HexColorField({ label, helperText, value, onChange, disabled = false, sx }) {
  const popover = usePopover();
  const [draft, setDraft] = useState(stripHash(value));
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    setDraft(stripHash(value));
    setInvalid(false);
  }, [value]);

  const commitDraft = () => {
    const next = normalizeHexColor(draft);
    if (!next) {
      // Keep the last valid colour and explain why.
      setInvalid(true);
      setDraft(stripHash(value));
      return;
    }
    setDraft(stripHash(next));
    if (next !== value) onChange?.(next);
  };

  return (
    <Stack direction="row" spacing={1.25} alignItems="flex-start" sx={sx}>
      <ButtonBase
        aria-label={`Choose ${label || 'colour'}`}
        disabled={disabled}
        onClick={popover.onOpen}
        sx={{
          mt: 0.25,
          width: 36,
          height: 36,
          flexShrink: 0,
          borderRadius: '50%',
          bgcolor: value,
          border: (theme) => `solid 2px ${theme.vars.palette.background.paper}`,
          boxShadow: (theme) => `0 0 0 1px ${varAlpha(theme.vars.palette.grey['500Channel'], 0.32)}`,
          ...(disabled && { opacity: 0.48 }),
        }}
      />

      <TextField
        fullWidth
        size="small"
        label={label}
        value={draft}
        disabled={disabled}
        error={invalid}
        helperText={invalid ? 'Use a hex code, e.g. #1f3a5f' : helperText}
        onChange={(event) => {
          setInvalid(false);
          setDraft(event.target.value.replace(/#/g, '').slice(0, 6));
        }}
        onBlur={commitDraft}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commitDraft();
          }
        }}
        InputProps={{ startAdornment: <InputAdornment position="start">#</InputAdornment> }}
        inputProps={{ spellCheck: false, style: { textTransform: 'lowercase' } }}
      />

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'top-left' } }}
      >
        <Box sx={{ p: 1.5, '& .react-colorful': { width: 220, height: 180 } }}>
          <HexColorPicker color={value} onChange={(next) => onChange?.(normalizeHexColor(next) || value)} />
        </Box>
      </CustomPopover>
    </Stack>
  );
}

HexColorField.propTypes = {
  label: PropTypes.string,
  helperText: PropTypes.node,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  sx: PropTypes.object,
};
