import { useMemo, useState } from 'react';
import { z as zod } from 'zod';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Unstable_Grid2';
import IconButton from '@mui/material/IconButton';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import { alpha } from '@mui/material/styles';

import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';

import {
  MAX_TITLE_LENGTH,
  MIN_OPTIONS,
  isDisallowedOptionLabel,
  QUESTION_SELECTION_TYPES,
  QUESTION_TYPE_MULTIPLE,
  QUESTION_TYPE_SINGLE,
  QUESTION_TYPE_TEXT,
} from './use-peep-questions';

// ----------------------------------------------------------------------

/** Read-only options as radios (single) or checkboxes (multiple). Also used by the list page. */
export function PeepQuestionOptionsPreview({ type, options = [], dense = false, selected = [] }) {
  const renderControl = (checked) =>
    type === QUESTION_TYPE_MULTIPLE ? (
      <Checkbox
        size="small"
        checked={checked}
        icon={<Iconify icon="mdi:checkbox-blank-circle-outline" width={20} />}
        checkedIcon={<Iconify icon="mdi:checkbox-marked-circle" width={20} />}
      />
    ) : (
      <Radio size="small" checked={checked} />
    );
  const items = options
    .map((option) =>
      typeof option === 'string' ? { key: option, label: option } : { key: option?.key, label: option?.label }
    )
    .filter((item) => item.label);

  if (!items.length) {
    return (
      <Typography variant="caption" color="text.disabled">
        No options yet.
      </Typography>
    );
  }

  return (
    <Stack spacing={dense ? 0 : 0.25}>
      {items.map((item, index) => {
        const checked = item.key !== undefined && selected.includes(item.key);
        return (
          <FormControlLabel
            // eslint-disable-next-line react/no-array-index-key
            key={`${item.label}-${index}`}
            disabled
            control={renderControl(checked)}
            label={
              <Typography variant="body2" sx={{ fontWeight: checked ? 600 : 400 }}>
                {item.label}
              </Typography>
            }
            sx={{
              m: 0,
              '& .MuiFormControlLabel-label.Mui-disabled': { color: 'text.primary' },
              ...(checked && { '& .MuiButtonBase-root.Mui-disabled': { color: 'primary.main' } }),
            }}
          />
        );
      })}
    </Stack>
  );
}

// ----------------------------------------------------------------------

const hasLetters = (value = '') => !value || /\p{L}/u.test(value);

const QuestionSchema = zod
  .object({
    prompt: zod
      .string()
      .trim()
      .min(1, { message: 'Question is required!' })
      .max(MAX_TITLE_LENGTH, { message: `Question must be ${MAX_TITLE_LENGTH} characters or less.` })
      .refine(hasLetters, { message: 'Question cannot be only numbers.' }),
    type: zod.enum([QUESTION_TYPE_SINGLE, QUESTION_TYPE_MULTIPLE, QUESTION_TYPE_TEXT]),
    // `optionKey` (not `key`/`id`) so it doesn't clash with useFieldArray's own key.
    options: zod.array(
      zod.object({
        optionKey: zod.string().optional(),
        label: zod.string().trim().max(200),
        score: zod.number().optional(),
        exclusive: zod.boolean().optional(),
      })
    ),
    required: zod.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.type === QUESTION_TYPE_TEXT) return;

    if (data.options.length < MIN_OPTIONS) {
      ctx.addIssue({
        code: zod.ZodIssueCode.custom,
        path: ['options'],
        message: `Add at least ${MIN_OPTIONS} options.`,
      });
    }

    const seen = new Set();
    data.options.forEach((option, index) => {
      const label = option.label.trim().toLowerCase();
      if (!label) {
        ctx.addIssue({
          code: zod.ZodIssueCode.custom,
          path: ['options', index, 'label'],
          message: 'Option text is required.',
        });
        return;
      }

      if (!option.optionKey && isDisallowedOptionLabel(option.label)) {
        ctx.addIssue({
          code: zod.ZodIssueCode.custom,
          path: ['options', index, 'label'],
          message: 'Use a real answer choice, not Yes / No / N/A / Other.',
        });
      }

      if (seen.has(label)) {
        ctx.addIssue({
          code: zod.ZodIssueCode.custom,
          path: ['options', index, 'label'],
          message: 'This option already exists.',
        });
      }
      seen.add(label);
    });
  });

const toFormValues = (question) => ({
  prompt: question?.prompt || '',
  type: question?.type || QUESTION_TYPE_SINGLE,
  options: question?.options?.length
    ? question.options.map((option) => ({
        optionKey: option.key,
        label: option.label,
        score: option.score,
        exclusive: option.exclusive,
      }))
    : [{ label: '' }, { label: '' }],
  required: Boolean(question?.required),
});

// ----------------------------------------------------------------------

export function PeepQuestionForm({ question, sortOrder, onSubmit, onCancel }) {
  const [newOption, setNewOption] = useState('');

  const methods = useForm({
    resolver: zodResolver(QuestionSchema),
    defaultValues: toFormValues(question),
  });

  const {
    control,
    setValue,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = methods;

  const { fields, append, remove, move } = useFieldArray({ control, name: 'options' });

  // Only the fields the selection cards and live preview need.
  const [title, type, options, required] = useWatch({
    control,
    name: ['prompt', 'type', 'options', 'required'],
  });

  const isTextType = type === QUESTION_TYPE_TEXT;

  const previewOptions = useMemo(
    () => (options || []).map((option) => option?.label?.trim()).filter(Boolean),
    [options]
  );

  const handleAddOption = () => {
    const label = newOption.trim();
    if (!label) return;
    append({ label });
    setNewOption('');
  };

  const submit = handleSubmit(async (data) => {
    await onSubmit({
      prompt: data.prompt,
      type: data.type,
      required: data.required,
      sortOrder: question?.sortOrder ?? sortOrder,
      ...(data.type !== QUESTION_TYPE_TEXT && {
        options: data.options.map((option) => ({
          ...(option.optionKey && { key: option.optionKey }),
          label: option.label,
          score: option.score ?? 0,
          exclusive: option.exclusive ?? false,
        })),
      }),
    });
  });

  const optionsError = errors.options?.message || errors.options?.root?.message;

  return (
    <Form methods={methods} onSubmit={submit}>
      <Card>
        <Grid container>
          <Grid xs={12} md={8}>
            <Stack spacing={2.5} sx={{ p: 3 }}>
              <Field.Text
                name="prompt"
                label="Question"
                placeholder="e.g. Potential Fire Risks"
                multiline
                minRows={3}
                maxRows={6}
                inputProps={{ maxLength: MAX_TITLE_LENGTH }}
              />

              <Box>
                <SectionLabel title="Selection type" />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  {QUESTION_SELECTION_TYPES.map((item) => {
                    const selected = type === item.value;
                    return (
                      <Stack
                        key={item.value}
                        direction="row"
                        spacing={1.25}
                        alignItems="center"
                        onClick={() => setValue('type', item.value, { shouldDirty: true })}
                        sx={{
                          flex: 1,
                          px: 1.5,
                          py: 1,
                          cursor: 'pointer',
                          borderRadius: 1.5,
                          border: 1.5,
                          borderColor: selected ? 'primary.main' : 'divider',
                          bgcolor: (theme) => (selected ? alpha(theme.palette.primary.main, 0.08) : 'transparent'),
                          transition: (theme) => theme.transitions.create(['border-color', 'background-color']),
                          '&:hover': { borderColor: selected ? 'primary.main' : 'text.disabled' },
                        }}
                      >
                        <Iconify
                          icon={item.icon}
                          width={22}
                          sx={{ color: selected ? 'primary.main' : 'text.disabled' }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" color={selected ? 'primary.main' : 'text.primary'}>
                            {item.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap component="div">
                            {item.description}
                          </Typography>
                        </Box>
                      </Stack>
                    );
                  })}
                </Stack>
              </Box>

              {!isTextType && (
              <Box>
                <SectionLabel
                  title="Options"
                  caption={`At least ${MIN_OPTIONS} answer choices — new options can't be Yes / No / N/A / Other`}
                />
                <Stack spacing={1.25} sx={{ maxHeight: 196, overflowY: 'auto', pr: 0.5, pt: 0.5 }}>
                  {fields.map((field, index) => (
                    <Stack key={field.id} direction="row" spacing={0.5} alignItems="flex-start">
                      <Field.Text
                        name={`options.${index}.label`}
                        size="small"
                        placeholder={`Option ${index + 1}`}
                      />
                      <ActionIcon
                        title="Move up"
                        icon="eva:arrow-ios-upward-fill"
                        disabled={index === 0}
                        onClick={() => move(index, index - 1)}
                      />
                      <ActionIcon
                        title="Move down"
                        icon="eva:arrow-ios-downward-fill"
                        disabled={index === fields.length - 1}
                        onClick={() => move(index, index + 1)}
                      />
                      <ActionIcon
                        title="Remove option"
                        icon="solar:trash-bin-trash-bold"
                        color="error"
                        disabled={fields.length <= MIN_OPTIONS}
                        onClick={() => remove(index)}
                      />
                    </Stack>
                  ))}
                </Stack>

                {optionsError && <FormHelperText error>{optionsError}</FormHelperText>}

                <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                  <TextField
                    size="small"
                    fullWidth
                    value={newOption}
                    placeholder="Add another option"
                    onChange={(event) => setNewOption(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleAddOption();
                      }
                    }}
                  />
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<Iconify icon="mingcute:add-line" />}
                    onClick={handleAddOption}
                    disabled={!newOption.trim()}
                  >
                    Add
                  </Button>
                </Stack>
              </Box>
              )}

              <Field.Switch name="required" label="Required" />
            </Stack>
          </Grid>

          <Grid
            xs={12}
            md={4}
            sx={{
              p: 3,
              bgcolor: 'background.neutral',
              borderLeft: { md: 1 },
              borderTop: { xs: 1, md: 0 },
              borderColor: { xs: 'divider', md: 'divider' },
            }}
          >
            <SectionLabel title="Preview" caption="How staff will see this question" />
            <Box
              sx={{
                borderRadius: 1.5,
                border: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                overflow: 'hidden',
              }}
            >
              <Box sx={{ px: 2, py: 1.5, bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08) }}>
                <Typography variant="subtitle1" color="primary.main" sx={{ fontWeight: 700 }}>
                  {title?.trim() || 'Question title'}
                  {required && (
                    <Box component="span" sx={{ color: 'error.main', ml: 0.5 }}>
                      *
                    </Box>
                  )}
                </Typography>
              </Box>
              <Box sx={{ px: 2, py: 1.5, maxHeight: 320, overflowY: 'auto' }}>
                {isTextType ? (
                  <TextField size="small" fullWidth disabled placeholder="Staff enter text" />
                ) : (
                  <PeepQuestionOptionsPreview type={type} options={previewOptions} />
                )}
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Stack
          direction="row"
          justifyContent="flex-end"
          spacing={1.5}
          sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider' }}
        >
          <Button variant="outlined" color="inherit" onClick={onCancel}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" color="primary" loading={isSubmitting}>
            {question ? 'Save changes' : 'Add question'}
          </LoadingButton>
        </Stack>
      </Card>
    </Form>
  );
}

// ----------------------------------------------------------------------

function SectionLabel({ title, caption }) {
  return (
    <Box sx={{ mb: 1.25 }}>
      <Typography variant="subtitle2">{title}</Typography>
      {caption && (
        <Typography variant="caption" color="text.secondary">
          {caption}
        </Typography>
      )}
    </Box>
  );
}

function ActionIcon({ title, icon, color = 'default', disabled, onClick }) {
  return (
    <Tooltip title={title}>
      <span>
        <IconButton size="small" color={color} disabled={disabled} onClick={onClick} sx={{ mt: 0.5 }}>
          <Iconify icon={icon} width={18} />
        </IconButton>
      </span>
    </Tooltip>
  );
}
