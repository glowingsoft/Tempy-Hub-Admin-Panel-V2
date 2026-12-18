import { Controller, useFormContext } from 'react-hook-form';

import { PhoneInput } from '../phone-input';

// ----------------------------------------------------------------------

export function RHFPhoneInput({ name, helperText, country = 'GB', ...other }) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <PhoneInput
          {...field}
          country={country}
          fullWidth
          value={field.value}
          // field.onChange follows the form's validation mode (e.g. mode: 'onSubmit' shows
          // "required" only after a submit attempt, then re-validates as the user types).
          // setValue(..., { shouldValidate: true }) validated on every change instead.
          onChange={(newValue) => field.onChange(newValue ?? '')}
          error={!!error}
          helperText={error ? error?.message : helperText}
          {...other}
        />
      )}
    />
  );
}
