import { useCallback, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';
import LoadingButton from '@mui/lab/LoadingButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { useCanManage } from 'src/auth/hooks';
import { ModuleSlug } from 'src/auth/permissions';
import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';

import { PeepQuestionOptionsPreview } from '../peep-question-form';
import { QUESTION_TYPE_META, QUESTION_TYPE_TEXT, usePeepQuestions } from '../use-peep-questions';

// ----------------------------------------------------------------------

function QuestionsSkeleton({ count = 3 }) {
  return (
    <Stack spacing={3}>
      {Array.from({ length: count }).map((_, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <Card key={index} sx={{ overflow: 'hidden' }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 2.5, py: 2, bgcolor: 'background.neutral' }}>
            <Skeleton variant="rounded" width={28} height={26} />
            <Skeleton variant="text" width={260} height={32} />
            <Skeleton variant="rounded" width={90} height={22} />
          </Stack>
          <Stack spacing={1.25} sx={{ px: 2.5, py: 2, pl: 7 }}>
            {Array.from({ length: 4 }).map((__, optionIndex) => (
              // eslint-disable-next-line react/no-array-index-key
              <Stack key={optionIndex} direction="row" spacing={1.5} alignItems="center">
                <Skeleton variant="circular" width={18} height={18} />
                <Skeleton variant="text" width={`${30 + ((optionIndex * 13) % 25)}%`} />
              </Stack>
            ))}
          </Stack>
        </Card>
      ))}
    </Stack>
  );
}

function EmptyState({ icon, title, description }) {
  return (
    <Card sx={{ p: 5, textAlign: 'center' }}>
      <Iconify icon={icon} width={48} sx={{ color: 'text.disabled', mb: 1 }} />
      <Typography variant="h6">{title}</Typography>
      {description && (
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      )}
    </Card>
  );
}

// ----------------------------------------------------------------------

function ActionButton({ title, icon, color = 'default', onClick }) {
  return (
    <Tooltip title={title}>
      <IconButton size="small" color={color} onClick={onClick}>
        <Iconify icon={icon} width={18} />
      </IconButton>
    </Tooltip>
  );
}

// ----------------------------------------------------------------------

export function PeepQuestionsListView() {
  const router = useRouter();
  const canManage = useCanManage(ModuleSlug.PEEP_FLOOR_PLAN);

  const { questions, isLoading, isFetching, isError, isDeleting, deleteQuestion } = usePeepQuestions();

  const [pendingDelete, setPendingDelete] = useState(null);

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    try {
      await deleteQuestion(pendingDelete._id);
      toast.success('Question deleted.');
      setPendingDelete(null);
    } catch {
      // baseQuery shows the error toast
    }
  }, [deleteQuestion, pendingDelete]);

  let content;

  if (isLoading) {
    content = <QuestionsSkeleton />;
  } else if (isError) {
    content = (
      <EmptyState
        icon="solar:danger-triangle-bold-duotone"
        title="Couldn't load PEEP questions"
        description="Please refresh the page or try again later."
      />
    );
  } else if (!questions.length) {
    content = <EmptyState icon="solar:clipboard-list-bold-duotone" title="No PEEP questions yet" />;
  } else {
    content = (
      <Stack spacing={3}>
        {questions.map((question, index) => {
          const typeMeta = QUESTION_TYPE_META[question.type];

          return (
            <Card key={question._id} sx={{ overflow: 'hidden', position: 'relative' }}>
              {isFetching && (
                <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 9 }} />
              )}

              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{
                  px: 2.5,
                  py: 1.75,
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                  borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`,
                }}
              >
                <Label variant="soft" color="primary" sx={{ minWidth: 28, height: 26 }}>
                  {index + 1}
                </Label>
                <Stack
                  direction="row"
                  alignItems="center"
                  flexWrap="wrap"
                  sx={{ flex: 1, minWidth: 0, columnGap: 1.5, rowGap: 0.75 }}
                >
                  <Typography variant="h6" color="primary.main">
                    {question.prompt}
                  </Typography>
                  {typeMeta && (
                    <Label variant="soft" color={typeMeta.color}>
                      {typeMeta.label}
                    </Label>
                  )}
                  {question.required && (
                    <Label variant="soft" color="warning">
                      Required
                    </Label>
                  )}
                </Stack>

                {canManage && (
                  <Stack direction="row" spacing={0.25}>
                    <ActionButton
                      title="Edit question"
                      icon="solar:pen-bold"
                      onClick={() => router.push(paths.owner.peepQuestions.edit(question._id))}
                    />
                    <ActionButton
                      title="Delete question"
                      icon="solar:trash-bin-trash-bold"
                      color="error"
                      onClick={() => setPendingDelete(question)}
                    />
                  </Stack>
                )}
              </Stack>

              <Box sx={{ px: 2.5, py: 2, pl: 7 }}>
                {question.type === QUESTION_TYPE_TEXT ? (
                  <TextField
                    size="small"
                    disabled
                    placeholder="Staff enter text"
                    sx={{ width: { xs: 1, sm: 360 } }}
                  />
                ) : (
                  <PeepQuestionOptionsPreview type={question.type} options={question.options} dense />
                )}
              </Box>
            </Card>
          );
        })}
      </Stack>
    );
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="PEEP Questions"
        links={[{ name: 'Dashboard', href: paths.owner.root }, { name: 'PEEP Questions' }]}
        action={
          canManage && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => router.push(paths.owner.peepQuestions.new)}
            >
              Add question
            </Button>
          )
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {isLoading ? (
        <Skeleton variant="text" width={120} sx={{ mb: 3 }} />
      ) : (
        !isError && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {questions.length} {questions.length === 1 ? 'question' : 'questions'}
          </Typography>
        )
      )}

      {content}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => !isDeleting && setPendingDelete(null)}
        title="Delete question"
        content={`Delete "${pendingDelete?.prompt}"?`}
        action={
          <LoadingButton variant="contained" color="error" loading={isDeleting} onClick={handleConfirmDelete}>
            Delete
          </LoadingButton>
        }
      />
    </DashboardContent>
  );
}
