import { useCallback } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useCanManage } from 'src/auth/hooks';
import { ModuleSlug } from 'src/auth/permissions';
import { paths } from 'src/routes/paths';
import { useParams, useRouter } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';

import { PeepQuestionForm } from '../peep-question-form';
import { usePeepQuestions } from '../use-peep-questions';

// ----------------------------------------------------------------------

const questionPaths = paths.owner.peepQuestions;

function FormSkeleton() {
  return (
    <Card>
      <Grid container>
        <Grid xs={12} md={8}>
          <Stack spacing={2.5} sx={{ p: 3 }}>
            <Skeleton variant="rounded" height={104} />
            <Box>
              <Skeleton variant="text" width={120} />
              <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
                {[0, 1, 2].map((index) => (
                  <Skeleton key={index} variant="rounded" height={56} sx={{ flex: 1, borderRadius: 1.5 }} />
                ))}
              </Stack>
            </Box>
            <Box>
              <Skeleton variant="text" width={80} />
              <Skeleton variant="text" width="60%" />
              <Stack spacing={1.25} sx={{ mt: 1 }}>
                {[0, 1, 2].map((index) => (
                  <Skeleton key={index} variant="rounded" height={40} />
                ))}
              </Stack>
            </Box>
            <Skeleton variant="rounded" width={110} height={24} />
          </Stack>
        </Grid>
        <Grid
          xs={12}
          md={4}
          sx={{ p: 3, bgcolor: 'background.neutral', borderLeft: { md: 1 }, borderColor: { md: 'divider' } }}
        >
          <Skeleton variant="text" width={80} />
          <Skeleton variant="text" width="70%" sx={{ mb: 1.5 }} />
          <Skeleton variant="rounded" height={52} sx={{ mb: 1, borderRadius: 1.5 }} />
          <Stack spacing={1.25} sx={{ px: 2, py: 1 }}>
            {[0, 1, 2].map((index) => (
              <Stack key={index} direction="row" spacing={1.5} alignItems="center">
                <Skeleton variant="circular" width={18} height={18} />
                <Skeleton variant="text" width={`${45 + index * 10}%`} />
              </Stack>
            ))}
          </Stack>
        </Grid>
      </Grid>
      <Stack
        direction="row"
        justifyContent="flex-end"
        spacing={1.5}
        sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider' }}
      >
        <Skeleton variant="rounded" width={80} height={36} />
        <Skeleton variant="rounded" width={120} height={36} />
      </Stack>
    </Card>
  );
}

export function PeepQuestionNewEditView() {
  const router = useRouter();
  const { id } = useParams();
  const canManage = useCanManage(ModuleSlug.PEEP_FLOOR_PLAN);

  const { isLoading, nextSortOrder, getQuestionById, createQuestion, updateQuestion } = usePeepQuestions();

  const isEdit = Boolean(id);
  const question = isEdit ? getQuestionById(id) : null;

  const goBack = useCallback(() => router.push(questionPaths.root), [router]);

  const handleSubmit = useCallback(
    async (payload) => {
      try {
        if (isEdit) {
          await updateQuestion(id, payload);
          toast.success('Question updated.');
        } else {
          await createQuestion(payload);
          toast.success('Question added.');
        }
        goBack();
      } catch {
        // baseQuery shows the error toast
      }
    },
    [createQuestion, goBack, id, isEdit, updateQuestion]
  );

  const backButton = (
    <Button variant="outlined" color="primary" startIcon={<Iconify icon="eva:arrow-ios-back-fill" />} onClick={goBack}>
      Back to PEEP questions
    </Button>
  );

  let content;

  if (isLoading) {
    content = <FormSkeleton />;
  } else if (!canManage) {
    content = (
      <Card sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          You can view PEEP questions but not change them
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Ask an owner with PEEP management access to add or edit questions.
        </Typography>
        {backButton}
      </Card>
    );
  } else if (isEdit && !question) {
    content = (
      <Card sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Question not found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          It may have been deleted.
        </Typography>
        {backButton}
      </Card>
    );
  } else {
    content = (
      <PeepQuestionForm
        key={question?._id || 'new'}
        question={question}
        sortOrder={nextSortOrder}
        onSubmit={handleSubmit}
        onCancel={goBack}
      />
    );
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={isEdit ? 'Edit question' : 'Add question'}
        links={[
          { name: 'Dashboard', href: paths.owner.root },
          { name: 'PEEP Questions', href: questionPaths.root },
          { name: isEdit ? (!isLoading && question?.prompt) || 'Edit' : 'Add question' },
        ]}
        sx={{ mb: 3 }}
      />

      {content}
    </DashboardContent>
  );
}
