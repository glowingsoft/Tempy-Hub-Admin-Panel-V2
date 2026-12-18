import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { LANDING_IMAGES } from '../assets';
import { SectionHeading } from '../components/section-heading';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

const IMAGE_SHADOW = '0 12px 36px rgba(7, 42, 82, 0.14)';

function Photo({ image, sx }) {
  return (
    <Box
      component="img"
      src={LANDING_IMAGES[image.key]}
      alt={image.alt}
      loading="lazy"
      // The colour holds the space until the photo has loaded.
      sx={{ width: '100%', display: 'block', objectFit: 'cover', bgcolor: '#DCEBF5', ...sx }}
    />
  );
}

/** Room marker on the example floor plan. */
function FloorPin({ pin }) {
  return (
    <Box
      sx={{
        position: 'absolute',
        left: pin.left,
        top: pin.top,
        gap: '2px',
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        transform: 'translate(-50%, -100%)',
      }}
    >
      <Box
        component="svg"
        viewBox="0 0 24 32"
        aria-hidden="true"
        sx={{
          height: 'auto',
          width: { xs: 12, sm: 20, md: 15, lg: 20 },
          fill: pin.color,
          filter: 'drop-shadow(0 3px 6px rgba(0, 0, 0, 0.5))',
        }}
      >
        <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 32 12 32s12-11.5 12-20.3C24 5.2 18.6 0 12 0z" />
        <circle cx="12" cy="11" r="4.2" fill="#FFFFFF" />
      </Box>
      <Box
        component="span"
        sx={{
          px: { xs: '4px', sm: '7px', md: '5px', lg: '7px' },
          py: { xs: '1px', sm: '2px' },
          color: '#FFFFFF',
          bgcolor: 'rgba(7, 42, 82, 0.92)',
          border: `1px solid ${pin.color}`,
          borderRadius: '9999px',
          fontSize: 10,
          fontWeight: 600,
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
        }}
      >
        {pin.label}
      </Box>
    </Box>
  );
}

function ModuleMedia({ media, flip }) {
  return (
    <Box component="figure" sx={{ m: 0, minWidth: 0, order: { md: flip ? 1 : 2 }, mb: media.inset ? { xs: 2.5, md: 3 } : 0 }}>
      <Box sx={{ position: 'relative' }}>
        <Photo
          image={media.main}
          sx={{
            borderRadius: '20px',
            boxShadow: IMAGE_SHADOW,
            aspectRatio: media.portrait ? { xs: '1 / 1', sm: '4 / 3', md: '1 / 1' } : '1376 / 768',
            ...(media.portrait && { maxHeight: 600 }),
          }}
        />
        {media.inset && (
          <Box
            sx={{
              // Hangs over the outer edge from 900px and stays inside the photo's sides below that.
              position: 'absolute',
              // The floor plan needs more room so its pins stay readable.
              width: media.pins ? { xs: '66%', sm: '56%' } : { xs: '38%', sm: '34%', md: '44%' },
              [flip ? 'left' : 'right']: { xs: 8, md: -12, lg: -18 },
              bottom: { xs: -18, md: -26 },
              overflow: 'hidden',
              borderRadius: '18px',
              border: { xs: '4px solid #FFFFFF', md: '6px solid #FFFFFF' },
              boxShadow: IMAGE_SHADOW,
            }}
          >
            <Photo image={media.inset} sx={{ aspectRatio: '1376 / 768', ...(media.pins && { bgcolor: '#0A1230' }) }} />
            {media.pins?.map((pin) => (
              <FloorPin key={pin.label} pin={pin} />
            ))}
          </Box>
        )}
      </Box>

      {media.caption && (
        <Box
          component="figcaption"
          className="tempy-body"
          sx={{
            // Keeps clear of the small image that overlaps the bottom edge: beside it, or below the wide
            // floor plan on phones.
            mt: media.pins ? { xs: 3.5, sm: 1.5 } : 1.5,
            width: media.pins ? { xs: '100%', sm: '40%' } : '40%',
            ml: flip ? 'auto' : 0,
            textAlign: flip ? 'right' : 'left',
            color: '#5B6075',
            fontSize: 13,
          }}
        >
          {media.caption}
        </Box>
      )}
    </Box>
  );
}

function PriceTag({ price }) {
  const free = !price.unit;

  return (
    <Box
      sx={{
        mt: 1.75,
        px: 2,
        py: 1,
        gap: 1.25,
        maxWidth: '100%',
        alignItems: 'center',
        display: 'inline-flex',
        borderRadius: '12px',
        border: '1px solid',
        color: free ? '#15803D' : '#0B3D70',
        bgcolor: free ? 'rgba(34, 197, 94, 0.14)' : '#EFF8FD',
        borderColor: free ? 'rgba(34, 197, 94, 0.3)' : '#CFE6F6',
      }}
    >
      <Iconify icon={free ? 'solar:gift-bold' : 'solar:tag-price-bold'} width={22} />
      <Box className="tempy-body" sx={{ fontSize: { xs: 14, lg: 15 }, '&.tempy-body': { lineHeight: 1.4 } }}>
        <Box component="span" sx={{ fontFamily: 'var(--font-display)', fontSize: { xs: 20, lg: 22 }, fontWeight: 800 }}>
          {price.amount}
        </Box>{' '}
        {price.unit}
        {price.offer && (
          <>
            {' · '}
            <strong>{price.offer}</strong>
          </>
        )}
      </Box>
    </Box>
  );
}

function ModuleRow({ item, idx }) {
  const flip = idx % 2 === 1;

  return (
    <Box
      component="article"
      id={item.id}
      aria-labelledby={`${item.id}-title`}
      sx={{
        display: 'grid',
        alignItems: 'center',
        gap: { xs: 4, md: 5, lg: 8 },
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
        // Clears the navbar and the sticky module bar.
        scrollMarginTop: { xs: 150, md: 160 },
      }}
    >
      <Box sx={{ minWidth: 0, order: { md: flip ? 2 : 1 } }}>
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              color: '#FFFFFF',
              bgcolor: '#1D72BD',
              borderRadius: '12px',
            }}
          >
            <Iconify icon={item.icon} width={22} />
          </Box>
          <Typography className="tempy-mono" sx={{ fontSize: 12, fontWeight: 700, color: '#1D72BD' }}>
            Module {idx + 1}
          </Typography>
        </Stack>

        <Typography
          component="h3"
          id={`${item.id}-title`}
          className="tempy-display"
          sx={{
            color: '#0B3D70',
            fontWeight: 800,
            textWrap: 'balance',
            fontSize: { xs: 22, sm: 26, lg: 30 },
            '&.tempy-display': { lineHeight: 1.18 },
          }}
        >
          {item.title}
        </Typography>

        <PriceTag price={item.price} />

        <Typography className="tempy-body" sx={{ mt: 2, color: '#5B6075', fontSize: { xs: 15, sm: 16, lg: 17 } }}>
          {item.desc}
        </Typography>

        <Box
          component="ul"
          sx={{
            m: 0,
            p: 0,
            mt: 2,
            display: 'grid',
            listStyle: 'none',
            columnGap: 3,
            rowGap: 1.5,
            // Two columns on tablets, where the text has the full width of the page.
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'minmax(0, 1fr)' },
          }}
        >
          {item.features.map((feature) => (
            <Box
              component="li"
              key={feature.text}
              className="tempy-body"
              sx={{
                gap: 1.5,
                display: 'flex',
                alignItems: 'flex-start',
                color: '#1B1F2E',
                fontSize: { xs: 15, lg: 16 },
                '&.tempy-body': { lineHeight: 1.5 },
              }}
            >
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  mt: '-3px',
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  color: '#1D72BD',
                  bgcolor: '#EFF8FD',
                  borderRadius: '9px',
                }}
              >
                <Iconify icon={feature.icon} width={18} />
              </Box>
              {feature.text}
            </Box>
          ))}
        </Box>

        {item.tiles && (
          <Stack
            component="ul"
            direction="row"
            flexWrap="wrap"
            gap={1}
            aria-label="Example kiosk tiles"
            sx={{ m: 0, p: 0, mt: 2.5, listStyle: 'none' }}
          >
            {item.tiles.map((tile, tileIdx) => (
              <Stack
                component="li"
                key={tile.label}
                direction="row"
                alignItems="center"
                spacing={0.75}
                className="tempy-body"
                sx={{
                  px: 1.5,
                  py: 0.75,
                  color: '#FFFFFF',
                  fontSize: 13,
                  fontWeight: 600,
                  borderRadius: '10px',
                  bgcolor: tileIdx % 2 ? '#1D72BD' : '#0B3D70',
                }}
              >
                <Iconify icon={tile.icon} width={16} />
                <span>{tile.label}</span>
              </Stack>
            ))}
          </Stack>
        )}

        {item.legend && (
          <Stack direction="row" flexWrap="wrap" gap={2} sx={{ mt: 2.5 }}>
            {item.legend.map((entry) => (
              <Stack
                key={entry.label}
                direction="row"
                alignItems="center"
                spacing={0.5}
                className="tempy-body"
                sx={{ fontSize: 14, fontWeight: 600 }}
              >
                <Iconify icon="solar:map-point-bold" width={18} sx={{ color: entry.color }} />
                <span>{entry.label}</span>
              </Stack>
            ))}
          </Stack>
        )}
      </Box>

      <ModuleMedia media={item.media} flip={flip} />
    </Box>
  );
}

export function ModulesSection() {
  const content = LANDING_PAGE_DATA.modules;

  return (
    <Box component="section" id="platform" className="tempy-section theme-paper" sx={{ py: { xs: 7, md: 10 } }}>
      <Container>
        <SectionHeading kicker={content.kicker} title={content.title} />
        <Stack sx={{ mt: { xs: 4, md: 6 }, gap: { xs: 8, md: 11 } }}>
          {content.items.map((item, idx) => (
            <ModuleRow key={item.id} item={item} idx={idx} />
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
