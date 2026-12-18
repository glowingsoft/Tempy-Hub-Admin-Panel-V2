import { useState, useEffect, forwardRef } from 'react';
import { getCountryCallingCode, parsePhoneNumber } from 'react-phone-number-input';
import PhoneNumberInput from 'react-phone-number-input/input';

import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';

import { getCountryCode } from './utils';
import { CountryListPopover } from './list';

// ----------------------------------------------------------------------

export const PhoneInput = forwardRef(
  ({ value, onChange, placeholder, country: inputCountryCode = 'GB', disableSelect, ...other }, ref) => {
    const defaultCountryCode = getCountryCode(value, inputCountryCode);

    const [selectedCountry, setSelectedCountry] = useState(defaultCountryCode);

    // Follow the country of the typed number only when the number actually identifies one.
    // While a number is still incomplete it can't be parsed, and falling back to the default
    // ('GB') here would reset a country the user just picked (e.g. Pakistan) on every keystroke.
    useEffect(() => {
      if (!value) return;
      let detectedCountry;
      try {
        detectedCountry = parsePhoneNumber(value)?.country;
      } catch {
        detectedCountry = undefined;
      }
      if (detectedCountry) {
        setSelectedCountry(detectedCountry);
      }
    }, [value]);

    const handleCountryChange = (countryCode) => {
      setSelectedCountry(countryCode);

      const phoneNumber = value ? parsePhoneNumber(value) : undefined;
      if (phoneNumber && phoneNumber.country !== countryCode) {
        onChange(`+${getCountryCallingCode(countryCode)}${phoneNumber.nationalNumber}`);
      }
    };

    return (
      <PhoneNumberInput
        ref={ref}
        country={selectedCountry}
        inputComponent={CustomInput}
        value={value}
        onChange={onChange}
        placeholder={placeholder ?? 'Enter phone number'}
        InputProps={
          disableSelect
            ? undefined
            : {
                startAdornment: (
                  <InputAdornment position="start" sx={{ ml: 1 }}>
                    <CountryListPopover
                      countryCode={selectedCountry}
                      onClickCountry={handleCountryChange}
                    />
                  </InputAdornment>
                ),
              }
        }
        {...other}
      />
    );
  }
);

// ----------------------------------------------------------------------

const CustomInput = forwardRef(({ ...props }, ref) => <TextField inputRef={ref} {...props} />);
