import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { Iconify } from 'src/components/iconify';

export function NotificationItem({ notification, onClick }) {
  return (
    <ListItemButton
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        width: 1,
        p: 2.5,
        gap: 2,
        textAlign: 'left',
        alignItems: 'flex-start',
        borderBottom: (theme) => `dashed 1px ${theme.vars.palette.divider}`,
      }}
    >
      <Iconify icon="solar:bell-bing-bold-duotone" width={24} />
      <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        {notification.title && (
          <Typography variant="subtitle2">{notification.title}</Typography>
        )}
        {notification.body && (
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {notification.body}
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary">
          {notification.timeSince}
        </Typography>
      </Stack>
      {!notification.isRead && (
        <Box
          aria-label="Unread"
          sx={{ width: 8, height: 8, mt: 1, borderRadius: '50%', bgcolor: 'info.main' }}
        />
      )}
    </ListItemButton>
  );
}
