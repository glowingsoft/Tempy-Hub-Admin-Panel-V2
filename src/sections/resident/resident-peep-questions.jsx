import { useMemo, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Collapse from '@mui/material/Collapse';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { Field } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';
import { useLazyGetPeepQuestionsQuery } from 'src/store/Reducer/peep-questions-api';

// ----------------------------------------------------------------------

export const PEEP_ANSWERS_FIELD = 'peepAnswers';

export const peepAnswerPath = (questionId) => `${PEEP_ANSWERS_FIELD}.id_${questionId}`;

export const getPeepAnswer = (answers, questionId) => answers?.[`id_${questionId}`];

const bySortOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);

const emptyAnswer = (question) => ({
  value: question.type === 'multiSelect' ? [] : '',
  otherText: '',
});

// ----------------------------------------------------------------------

export function ResidentPeepQuestions({ organizationId, onQuestionsChange, initialQuestions, initialAnswers }) {
  const { control, setValue, getValues } = useFormContext();

  const [expanded, setExpanded] = useState(false);
  const [fetchQuestions, { isFetching, isError }] = useLazyGetPeepQuestionsQuery();
  const [questions, setQuestions] = useState([]);

  const sortedQuestions = useMemo(() => [...questions].sort(bySortOrder), [questions]);

  const applyQuestions = (list) => {
    const saved = new Map(
      (Array.isArray(initialAnswers) ? initialAnswers : []).map((answer) => [String(answer.questionId), answer])
    );

    const answers = {};
    list.forEach((question) => {
      const empty = emptyAnswer(question);
      const previous = saved.get(String(question._id));
      answers[`id_${question._id}`] = previous
        ? {
            value: previous.value ?? empty.value,
            otherText: previous.otherText || '',
          }
        : empty;
    });

    setValue(PEEP_ANSWERS_FIELD, answers);
    setQuestions(list);
    onQuestionsChange?.(list);
  };

  const loadQuestions = async () => {
    if (Array.isArray(initialQuestions) && initialQuestions.length) {
      applyQuestions(initialQuestions.filter((question) => question.active !== false));
      return;
    }

    try {
      const data = await fetchQuestions({ organizationId, includeInactive: false }, true).unwrap();
      applyQuestions(Array.isArray(data) ? data : []);
    } catch {
      setQuestions([]);
      onQuestionsChange?.([]);
    }
  };

  const handleToggle = () => {
    if (!expanded && !questions.length) {
      loadQuestions();
    }
    setExpanded((prev) => !prev);
  };

  const toggleMultiOption = (question, option) => {
    const path = `${peepAnswerPath(question._id)}.value`;
    const previous = getValues(path) || [];

    let value;
    if (previous.includes(option.key)) {
      value = previous.filter((key) => key !== option.key);
    } else if (option.exclusive) {
      value = [option.key];
    } else {
      const exclusiveKeys = question.options.filter((item) => item.exclusive).map((item) => item.key);
      value = [...previous.filter((key) => !exclusiveKeys.includes(key)), option.key];
    }

    setValue(path, value, { shouldDirty: true, shouldValidate: true });
  };

  let body = null;

  if (isFetching) {
    body = (
      <Stack spacing={2}>
        {[0, 1, 2].map((index) => (
          <Box key={index}>
            <Skeleton variant="text" width="40%" sx={{ mb: 0.5 }} />
            <Skeleton variant="rounded" height={48} />
          </Box>
        ))}
      </Stack>
    );
  } else if (isError) {
    body = (
      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="body2" color="error.main">
          Couldn&apos;t load PEEP questions.
        </Typography>
        <Button size="small" color="primary" onClick={loadQuestions}>
          Try again
        </Button>
      </Stack>
    );
  } else if (!sortedQuestions.length) {
    body = (
      <Typography variant="body2" color="text.secondary">
        No PEEP questions found.
      </Typography>
    );
  } else {
    body = (
      <Stack spacing={2.5}>
        {sortedQuestions.map((question, index) => {
          const basePath = peepAnswerPath(question._id);
          const options = question.options || [];

          return (
            <Stack key={question._id} spacing={1}>
              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" rowGap={0.5}>
                <Typography variant="subtitle2">
                  {index + 1}. {question.prompt}
                </Typography>
                {question.type !== 'text' && (
                  <Label variant="soft" color="info">
                    {question.type === 'multiSelect' ? 'Multiple choice' : 'Single choice'}
                  </Label>
                )}
              </Stack>

              {question.type === 'text' && (
                <Field.Text name={`${basePath}.value`} size="small" placeholder="Enter answer" />
              )}

              {question.type !== 'text' && (
                <Controller
                  name={`${basePath}.value`}
                  control={control}
                  render={({ field, fieldState: { error } }) => (
                    <Box sx={{ pl: 0.5 }}>
                      {question.type === 'singleSelect' ? (
                        <RadioGroup
                          value={field.value || ''}
                          onChange={(event) => field.onChange(event.target.value)}
                        >
                          {options.map((option) => (
                            <FormControlLabel
                              key={option.key}
                              value={option.key}
                              control={<Radio size="small" />}
                              label={<Typography variant="body2">{option.label}</Typography>}
                              sx={{ m: 0 }}
                            />
                          ))}
                        </RadioGroup>
                      ) : (
                        <Stack>
                          {options.map((option) => (
                            <FormControlLabel
                              key={option.key}
                              control={
                                <Checkbox
                                  size="small"
                                  checked={(field.value || []).includes(option.key)}
                                  onChange={() => toggleMultiOption(question, option)}
                                  icon={<Iconify icon="mdi:radiobox-blank" width={20} />}
                                  checkedIcon={<Iconify icon="mdi:radiobox-marked" width={20} />}
                                />
                              }
                              label={<Typography variant="body2">{option.label}</Typography>}
                              sx={{ m: 0 }}
                            />
                          ))}
                        </Stack>
                      )}
                      {error && <FormHelperText error>{error.message}</FormHelperText>}
                    </Box>
                  )}
                />
              )}

              {question.allowOther && (
                <Field.Text
                  name={`${basePath}.otherText`}
                  size="small"
                  placeholder="Other (please specify)"
                />
              )}
            </Stack>
          );
        })}
      </Stack>
    );
  }

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 1.5,
        border: 1,
        borderColor: 'divider',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={organizationId ? handleToggle : undefined}
        sx={{ cursor: organizationId ? 'pointer' : 'default' }}
      >
        <Box>
          <Typography variant="subtitle2">
            PEEP questions{' '}
            <Typography component="span" variant="body2" color="text.secondary">
              (optional)
            </Typography>
          </Typography>
          <Typography variant="caption" color="text.secondary">
            All questions are optional. Answer the ones that apply to this resident.
          </Typography>
        </Box>

        <Tooltip title={expanded ? 'Hide PEEP questions' : 'Show PEEP questions'}>
          <span>
            <IconButton
              color="primary"
              disabled={!organizationId}
              onClick={(event) => {
                event.stopPropagation();
                handleToggle();
              }}
            >
              <Iconify
                icon="eva:arrow-ios-downward-fill"
                sx={{
                  transition: (theme) => theme.transitions.create('transform'),
                  ...(expanded && { transform: 'rotate(180deg)' }),
                }}
              />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      <Collapse in={expanded} unmountOnExit={false}>
        {body && <Box sx={{ mt: 2 }}>{body}</Box>}
      </Collapse>
    </Box>
  );
}
