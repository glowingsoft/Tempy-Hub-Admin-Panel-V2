import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { SectionHeading } from '../components/section-heading';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

const MODULE_ICONS = Object.fromEntries(LANDING_PAGE_DATA.modules.items.map(({ id, icon }) => [id, icon]));

const twoColumns = { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' };

const formatPounds = (amount) => {
  const rounded = Math.round(amount * 100) / 100;
  return `£${rounded.toLocaleString('en-GB', {
    minimumFractionDigits: rounded % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * First-year cost of one module with the introductory offers: the annual module is half price
 * all year, monthly modules are half price for 3 months.
 */
function getCost({ price, per }, residents, staff) {
  if (per === 'home') {
    const monthly = price / 24;
    return { introMonth: monthly, laterMonth: monthly, year: price / 2, fullYear: price };
  }
  const monthly = price * (per === 'resident' ? residents : staff);
  return { introMonth: monthly / 2, laterMonth: monthly, year: monthly * 10.5, fullYear: monthly * 12 };
}

// ----------------------------------------------------------------------

function NumberField({ label, icon, value, onChange }) {
  return (
    <Box component="label" className="tempy-body" sx={{ display: 'block', color: '#0B3D70', fontSize: 15, fontWeight: 600 }}>
      {label}
      <Box sx={{ position: 'relative', mt: 0.75 }}>
        <Iconify
          icon={icon}
          width={20}
          sx={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#1D72BD' }}
        />
        <Box
          component="input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          // Whole numbers only, up to 9999.
          onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 4))}
          sx={{
            pl: 6,
            pr: 2,
            width: '100%',
            height: 52,
            color: '#1B1F2E',
            bgcolor: '#FFFFFF',
            fontFamily: 'inherit',
            fontSize: 17,
            fontWeight: 600,
            borderRadius: '14px',
            border: '2px solid #E2E8F0',
            transition: 'border-color 0.2s',
            '&:focus': { outline: '3px solid #74D4FF', borderColor: '#1D72BD' },
          }}
        />
      </Box>
    </Box>
  );
}

function ModuleOption({ option, checked, onToggle }) {
  return (
    <Box
      component="label"
      className="tempy-body"
      sx={{
        position: 'relative',
        px: 2,
        py: 1.75,
        gap: 1.5,
        display: 'flex',
        alignItems: 'center',
        borderRadius: '14px',
        border: '2px solid',
        borderColor: checked ? '#1D72BD' : '#E2E8F0',
        bgcolor: checked ? '#E3F2FC' : '#FFFFFF',
        cursor: option.locked ? 'default' : 'pointer',
        transition: 'background-color 0.2s, border-color 0.2s',
        '&:hover': { borderColor: '#1D72BD' },
        '&:has(input:focus-visible)': { outline: '3px solid #74D4FF', outlineOffset: '2px' },
      }}
    >
      <Box
        component="input"
        type="checkbox"
        checked={checked}
        disabled={option.locked}
        onChange={onToggle}
        sx={{ position: 'absolute', inset: 0, m: 0, opacity: 0, pointerEvents: 'none' }}
      />
      <Iconify icon={MODULE_ICONS[option.id]} width={26} sx={{ flexShrink: 0, color: '#1D72BD' }} />
      <Box
        component="span"
        sx={{ flexGrow: 1, minWidth: 0, color: '#1B1F2E', fontSize: 15, fontWeight: 600, lineHeight: 1.35 }}
      >
        {option.label}
        <Box component="span" sx={{ mt: 0.25, display: 'block', color: '#5B6075', fontSize: 13, fontWeight: 500 }}>
          {option.priceText}
        </Box>
      </Box>
      <Box
        component="span"
        sx={{
          flexShrink: 0,
          width: 26,
          height: 26,
          display: 'grid',
          placeItems: 'center',
          color: checked ? '#FFFFFF' : 'transparent',
          bgcolor: checked ? '#1D72BD' : '#FFFFFF',
          borderRadius: '8px',
          border: '2px solid',
          borderColor: checked ? '#1D72BD' : '#B9C6D6',
          transition: 'background-color 0.2s, border-color 0.2s',
        }}
      >
        <Iconify icon="lucide:check" width={16} />
      </Box>
    </Box>
  );
}

function Estimate({ content, rows }) {
  const total = (key) => formatPounds(rows.reduce((sum, row) => sum + row[key], 0));

  return (
    <Box
      component="aside"
      aria-label={content.title}
      sx={{
        p: { xs: 2.5, sm: 3.75 },
        // Stays beside the module list while it scrolls, just under the navbar.
        position: { lg: 'sticky' },
        top: { lg: 95 },
        color: '#FFFFFF',
        bgcolor: '#072A52',
        borderRadius: '20px',
        boxShadow: '0 12px 36px rgba(7, 42, 82, 0.2)',
      }}
    >
      <Typography
        component="h3"
        className="tempy-display"
        sx={{ fontSize: { xs: 20, sm: 23 }, fontWeight: 700, '&.tempy-display': { lineHeight: 1.2 } }}
      >
        {content.title}
      </Typography>

      <Box component="ul" className="tempy-body" sx={{ m: 0, mt: 1.5, p: 0, listStyle: 'none', fontSize: 14.5 }}>
        {rows.map((row) => (
          <Box
            component="li"
            key={row.id}
            sx={{
              py: 1.125,
              gap: 2,
              display: 'flex',
              lineHeight: 1.45,
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
            }}
          >
            <span>{row.label}</span>
            <Box component="span" sx={{ flexShrink: 0, fontWeight: 700 }}>
              {row.price === 0 ? (
                'Free'
              ) : (
                <>
                  <Box component="s" sx={{ mr: 0.75, color: '#8FB0D1', fontSize: '0.88em', fontWeight: 500 }}>
                    {formatPounds(row.fullYear)}
                  </Box>
                  {formatPounds(row.year)}
                </>
              )}
            </Box>
          </Box>
        ))}
      </Box>

      <Box aria-live="polite" className="tempy-body" sx={{ mt: 1.5 }}>
        {[
          [content.introMonths, total('introMonth')],
          [content.laterMonths, total('laterMonth')],
        ].map(([label, amount]) => (
          <Box
            key={label}
            sx={{
              py: 0.5,
              gap: 2,
              display: 'flex',
              fontSize: 15,
              alignItems: 'baseline',
              justifyContent: 'space-between',
            }}
          >
            <span>{label}</span>
            <Box
              component="span"
              sx={{
                color: '#74D4FF',
                fontFamily: 'var(--font-display)',
                fontSize: { xs: 26, sm: 30 },
                fontWeight: 800,
                lineHeight: 1.2,
              }}
            >
              {amount}
            </Box>
          </Box>
        ))}
      </Box>

      <Typography className="tempy-body" sx={{ mt: 1.5, mb: 2.5, color: '#A9C7E4', fontSize: 13.5 }}>
        {content.note}
      </Typography>

      <a href="#interest" className="tempy-btn-primary" style={{ width: '100%' }}>
        {content.cta}
      </a>
    </Box>
  );
}

// ----------------------------------------------------------------------

export function PricingSection({ selected, onChange }) {
  const content = LANDING_PAGE_DATA.pricing;
  // Kept as text so a field can be emptied while typing.
  const [residents, setResidents] = useState(String(content.defaultResidents));
  const [staff, setStaff] = useState(String(content.defaultStaff));

  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  const rows = content.options
    .filter((option) => selected.includes(option.id))
    .map((option) => ({ ...option, ...getCost(option, Number(residents), Number(staff)) }));

  return (
    <Box component="section" id="pricing" className="tempy-section theme-lav" sx={{ py: { xs: 7, md: 10 } }}>
      <Container>
        <SectionHeading kicker={content.kicker} title={content.title} intro={content.intro} />

        <Box
          sx={{
            mt: { xs: 4, md: 5 },
            display: 'grid',
            alignItems: 'start',
            gap: { xs: 3.5, lg: 4 },
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.25fr) minmax(0, 0.75fr)' },
          }}
        >
          <div>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: twoColumns }}>
              <NumberField label="Number of residents" icon="solar:home-smile-bold" value={residents} onChange={setResidents} />
              <NumberField label="Number of staff" icon="solar:users-group-rounded-bold" value={staff} onChange={setStaff} />
            </Box>

            <Box
              role="group"
              aria-label="Choose your modules"
              sx={{ mt: 2.5, gap: 1.5, display: 'grid', gridTemplateColumns: twoColumns }}
            >
              {content.options.map((option) => (
                <ModuleOption
                  key={option.id}
                  option={option}
                  checked={selected.includes(option.id)}
                  onToggle={() => toggle(option.id)}
                />
              ))}
            </Box>

            <Typography className="tempy-body" sx={{ mt: 2.5, color: '#5B6075', fontSize: 15 }}>
              <Box component="strong" sx={{ color: '#0B3D70' }}>
                Introductory offers:
              </Box>{' '}
              {content.offers}
            </Typography>
          </div>

          <Estimate content={content.summary} rows={rows} />
        </Box>
      </Container>
    </Box>
  );
}
