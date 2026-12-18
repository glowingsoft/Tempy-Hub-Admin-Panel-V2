import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Popover from '@mui/material/Popover';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import ListItemText from '@mui/material/ListItemText';
import InputAdornment from '@mui/material/InputAdornment';

import { countries } from 'src/assets/data/countries';

import { Iconify, FlagIcon } from 'src/components/iconify';
import { SearchNotFound } from 'src/components/search-not-found';

import { usePopover } from '../custom-popover';
import { getCountry, applyFilter } from './utils';

// ----------------------------------------------------------------------

const LIST_HEIGHT = 320;
const MIN_LIST_HEIGHT = 180;
const EDGE_GAP = 8;

// Fit the list inside the surrounding dialog (or the window when not in one): open below
// when there's room, otherwise on the side with more space, capped to that space.
function getPlacement(anchor) {
  const rect = anchor.getBoundingClientRect();
  const bounds = anchor.closest('.MuiDialog-paper')?.getBoundingClientRect() ?? {
    top: 0,
    bottom: window.innerHeight,
  };

  const spaceBelow = bounds.bottom - rect.bottom - EDGE_GAP;
  const spaceAbove = rect.top - bounds.top - EDGE_GAP;

  if (spaceBelow >= LIST_HEIGHT || spaceBelow >= spaceAbove) {
    return { above: false, height: Math.max(MIN_LIST_HEIGHT, Math.min(LIST_HEIGHT, spaceBelow)) };
  }
  return { above: true, height: Math.max(MIN_LIST_HEIGHT, Math.min(LIST_HEIGHT, spaceAbove)) };
}

export function CountryListPopover({ countryCode, onClickCountry }) {
  const popover = usePopover();
  const [placement, setPlacement] = useState({ above: false, height: LIST_HEIGHT });

  const handleOpen = useCallback(
    (event) => {
      setPlacement(getPlacement(event.currentTarget));
      popover.onOpen(event);
    },
    [popover]
  );

  const selectedCountry = getCountry(countryCode);

  const [searchCountry, setSearchCountry] = useState('');

  const handleSearchCountry = useCallback((event) => {
    setSearchCountry(event.target.value);
  }, []);

  const dataFiltered = applyFilter({
    inputData: countries,
    query: searchCountry,
  });

  const notFound = !dataFiltered.length && !!setSearchCountry;

  const renderButton = (
    <ButtonBase disableRipple onClick={handleOpen}>
      <FlagIcon code={selectedCountry?.code} sx={{ width: 22, height: 22, borderRadius: '50%' }} />

      <Iconify
        icon="eva:chevron-down-fill"
        sx={{ ml: 0.5, flexShrink: 0, color: 'text.disabled' }}
      />

      <Divider orientation="vertical" flexItem sx={{ mr: 1 }} />
    </ButtonBase>
  );

  const renderList = (
    <MenuList>
      {dataFiltered.map((country) => {
        if (!country.code) {
          return null;
        }

        return (
          <MenuItem
            key={country.code}
            selected={countryCode === country.code}
            autoFocus={countryCode === country.code}
            onClick={() => {
              popover.onClose();
              setSearchCountry('');
              onClickCountry(country.code);
            }}
          >
            <FlagIcon
              code={country.code}
              sx={{ mr: 1, width: 22, height: 22, borderRadius: '50%' }}
            />

            <ListItemText
              primary={country.label}
              secondary={`${country.code} (+${country.phone})`}
              primaryTypographyProps={{ noWrap: true, typography: 'body2' }}
              secondaryTypographyProps={{ typography: 'caption' }}
            />
          </MenuItem>
        );
      })}
    </MenuList>
  );

  return (
    <>
      {renderButton}

      <Popover
        disableRestoreFocus
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={() => {
          popover.onClose();
          setSearchCountry('');
        }}
        anchorOrigin={{ vertical: placement.above ? 'top' : 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: placement.above ? 'bottom' : 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              width: 1,
              height: placement.height,
              // Solid paper: the theme's frosted popover background lets the form fields
              // behind the list show through inside a dialog.
              bgcolor: 'background.paper',
              backgroundImage: 'none',
              backdropFilter: 'none',
              maxWidth: 320,
              display: 'flex',
              flexDirection: 'column',
            },
          },
        }}
      >
        <Box sx={{ px: 1, py: 1.5 }}>
          <TextField
            autoFocus
            fullWidth
            value={searchCountry}
            onChange={handleSearchCountry}
            // This popover lives inside the phone TextField, so key presses bubble (through the
            // React tree) to the phone input's own onKeyDown, which takes over Backspace/Delete
            // for phone formatting. Keep them here so the search can be erased; Escape still
            // bubbles so the popover can close.
            onKeyDown={(event) => {
              if (event.key !== 'Escape') event.stopPropagation();
            }}
            placeholder="Search..."
            // No browser autofill suggestions (they showed up detached at the top of the page).
            inputProps={{ autoComplete: 'off', name: 'country-search' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Box sx={{ flex: '1 1 auto', overflowX: 'hidden' }}>
          {notFound ? <SearchNotFound query={searchCountry} sx={{ px: 2, pt: 5 }} /> : renderList}
        </Box>
      </Popover>
    </>
  );
}
