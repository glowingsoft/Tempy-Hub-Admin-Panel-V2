import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Container from '@mui/material/Container';
import { Iconify } from 'src/components/iconify';
import { SectionHeading } from '../components/section-heading';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

function FaqItem({ id, question, answer, open, onToggle }) {
  return (
    <Box
      sx={{
        bgcolor: '#FFFFFF',
        borderRadius: '14px',
        border: '1px solid',
        borderColor: open ? '#1D72BD' : '#E2E8F0',
        transition: 'border-color 0.2s',
        '&:hover': { borderColor: '#1D72BD' },
      }}
    >
      <Box component="h3" sx={{ m: 0 }}>
        <Box
          component="button"
          type="button"
          id={`${id}-question`}
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          onClick={onToggle}
          className="tempy-body"
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            gap: 2,
            width: '100%',
            border: 0,
            display: 'flex',
            cursor: 'pointer',
            textAlign: 'left',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#0B3D70',
            bgcolor: 'transparent',
            borderRadius: '14px',
            fontSize: { xs: 16, md: 17 },
            fontWeight: 700,
            '&.tempy-body': { lineHeight: 1.45 },
            '&:focus-visible': { outline: '3px solid #74D4FF', outlineOffset: '2px' },
          }}
        >
          {question}
          <Iconify icon={open ? 'lucide:minus' : 'lucide:plus'} width={22} sx={{ flexShrink: 0, color: '#1D72BD' }} />
        </Box>
      </Box>

      <Collapse in={open} role="region" id={`${id}-answer`} aria-labelledby={`${id}-question`}>
        <Box
          className="tempy-body"
          sx={{ px: { xs: 2, sm: 3 }, pb: 2.5, color: '#5B6075', fontSize: { xs: 15, md: 16 } }}
        >
          {answer}
        </Box>
      </Collapse>
    </Box>
  );
}

export function FaqSection() {
  const content = LANDING_PAGE_DATA.faq;
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <Box component="section" id="faq" className="tempy-section theme-paper" sx={{ pt: { xs: 7, md: 10 }, pb: { xs: 4, md: 6 } }}>
      <Container>
        <SectionHeading center kicker={content.kicker} title={content.title} />

        <Box sx={{ mt: { xs: 4, md: 5 }, mx: 'auto', maxWidth: 820, display: 'grid', gap: 1.5 }}>
          {content.items.map((item, idx) => (
            <FaqItem
              key={item.q}
              id={`faq-${idx}`}
              question={item.q}
              answer={item.a}
              open={openIndex === idx}
              onToggle={() => setOpenIndex(openIndex === idx ? null : idx)}
            />
          ))}
        </Box>
      </Container>
    </Box>
  );
}
