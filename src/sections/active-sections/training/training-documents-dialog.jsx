import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------
// PDF preview for the documents attached to a training record.
// Uses each document's `url` from the API (http/https only).
// ----------------------------------------------------------------------

const safeUrl = (url) => (typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '');

export function TrainingDocumentsDialog({ open, onClose, documents = [], title }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (open) setIndex(0);
  }, [open]);

  const current = documents[index];
  const url = safeUrl(current?.url);
  const name = current?.originalName || current?.key || 'Document';

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h6" noWrap>
            {title || 'Training documents'}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {name}
          </Typography>
        </Box>

        {url && (
          <IconButton
            component="a"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            title="Open in new tab"
          >
            <Iconify icon="solar:arrow-right-up-linear" />
          </IconButton>
        )}
        <IconButton onClick={onClose} size="small">
          <Iconify icon="eva:close-fill" />
        </IconButton>
      </DialogTitle>

      {documents.length > 1 && (
        <Tabs
          value={index}
          onChange={(event, next) => setIndex(next)}
          variant="scrollable"
          sx={{ px: 3, boxShadow: (theme) => `inset 0 -1px 0 ${theme.palette.divider}` }}
        >
          {documents.map((doc, docIndex) => (
            <Tab
              key={doc.key || docIndex}
              value={docIndex}
              label={doc.originalName || `Document ${docIndex + 1}`}
              sx={{ maxWidth: 220 }}
            />
          ))}
        </Tabs>
      )}

      <DialogContent dividers sx={{ p: 0, bgcolor: 'grey.100' }}>
        {url ? (
          <Box
            key={url}
            component="iframe"
            title={name}
            src={url}
            sx={{ width: 1, height: { xs: 480, md: 720 }, border: 0, bgcolor: 'common.white', display: 'block' }}
          />
        ) : (
          <Box sx={{ height: 360, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Preview is not available for this document.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

TrainingDocumentsDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  documents: PropTypes.array,
  title: PropTypes.string,
};
