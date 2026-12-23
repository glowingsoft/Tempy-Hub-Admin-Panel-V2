import PropTypes from 'prop-types';

import Grid from '@mui/material/Unstable_Grid2';
import Skeleton from '@mui/material/Skeleton';

import { CourseWidgetSummary } from 'src/sections/overview/course/course-widget-summary';

import { widgetIcon } from './constants';

// ----------------------------------------------------------------------

export function FamilyGroupSummaryCards({ cards, loading = false, sx }) {
  return (
    <Grid container spacing={3} sx={sx}>
      {cards.map(({ title, total, color, icon }) => (
        <Grid key={title} xs={12} sm={6} md={3}>
          {loading ? (
            <Skeleton variant="rounded" height={124} sx={{ borderRadius: 2 }} />
          ) : (
            <CourseWidgetSummary title={title} total={total} color={color} icon={widgetIcon(icon)} />
          )}
        </Grid>
      ))}
    </Grid>
  );
}

FamilyGroupSummaryCards.propTypes = {
  cards: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  sx: PropTypes.object,
};
