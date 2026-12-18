import dayjs from 'dayjs';

import { normalizeHexColor } from 'src/components/color-utils';

export const NEWSLETTER_STATUS_OPTIONS = [
  { value: 'all', label: 'All', color: 'primary', countKey: 'all' },
  { value: 'draft', label: 'Draft', color: 'default', countKey: 'draft' },
  { value: 'scheduled', label: 'Scheduled', color: 'warning', countKey: 'scheduled' },
  { value: 'sending', label: 'Sending', color: 'info', countKey: 'sending' },
  { value: 'sent', label: 'Sent', color: 'success', countKey: 'sent' },
];

export const NEWSLETTER_SECTION_OPTIONS = [
  { key: 'welcome', label: 'Welcome from the manager' },
  { key: 'highlights', label: 'Highlights' },
  { key: 'comingUp', label: 'Coming up' },
  { key: 'notices', label: 'Notices' },
  { key: 'newResidents', label: 'New residents' },
  { key: 'gallery', label: 'Photo gallery' },
  { key: 'values', label: 'Core values' },
];

// ----------------------------------------------------------------------
// Newsletter branding (logo, heading + core values) — collected in the Newsletter branding dialog.

export const SITE_BRANDING_MAX_VALUES = 4;
export const SITE_BRANDING_HEADING_MAX = 60;
export const SITE_BRANDING_VALUE_TITLE_MAX = 40;
export const NEWSLETTER_IMAGE_MAX_SIZE = 5 * 1024 * 1024;
export const NEWSLETTER_IMAGE_ACCEPT = { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] };

export function createLocalId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// An image slot:
// - `file`: an image picked but not uploaded yet (uploaded to S3 when the branding is saved)
// - `key`:  the S3 object key sent to the API
// - `url`:  a link used only to preview an already-saved image
export function emptyImageSlot() {
  return { file: null, key: '', url: '' };
}

const isHttpUrl = (value) => /^https?:\/\//i.test(String(value || ''));

/**
 * Build an image slot from an API value, which may be:
 * - an object `{ key, url }` (or `path` / `fileUrl`), or
 * - a string: an S3 key, or a full link. A full link is shown as-is; for a bare key
 *   a companion link (e.g. `logoUrl`) is used for the preview when the API sends one.
 * Whatever came from the API is kept as `key`, so an unchanged image is sent back as it was.
 */
export function toImageSlot(raw, companionUrl = '') {
  if (!raw) return emptyImageSlot();

  if (typeof raw === 'object') {
    const key = raw.key || raw.path || '';
    const url = raw.url || raw.fileUrl || (isHttpUrl(key) ? key : '') || companionUrl || '';
    return { ...emptyImageSlot(), key: key || url, url };
  }

  const key = String(raw);
  return { ...emptyImageSlot(), key, url: isHttpUrl(key) ? key : companionUrl || '' };
}

// Each value row has an uploaded icon image (an image slot) and a title.
export function emptyBrandingValue() {
  return { id: createLocalId(), icon: emptyImageSlot(), title: '' };
}

// Brand colours are always stored as lowercase `#rrggbb`.
export const SITE_BRANDING_DEFAULT_COLORS = { primary: '#1f3a5f', accent: '#7cb342', headerText: '#ffffff' };

export const SITE_BRANDING_COLOR_FIELDS = [
  { key: 'primary', label: 'Primary', helper: 'Header background and headings' },
  { key: 'accent', label: 'Accent', helper: 'Highlights, dividers and links' },
  { key: 'headerText', label: 'Header text', helper: 'Text shown on the primary header' },
];

export const HEX_COLOR_REGEX = /^#[0-9a-f]{6}$/i;

export function emptySiteBranding() {
  return {
    logo: emptyImageSlot(),
    // Logo key the site had when loaded; used to tell the API the logo was removed.
    savedLogoKey: '',
    heading: '',
    colors: { ...SITE_BRANDING_DEFAULT_COLORS },
    values: [],
  };
}

/** Turn the GET /family-brand response into the dialog's form state. */
export function hydrateSiteBranding(detail) {
  const defaults = emptySiteBranding();
  if (!detail || typeof detail !== 'object') return defaults;

  const colors = Object.fromEntries(
    SITE_BRANDING_COLOR_FIELDS.map(({ key }) => [
      key,
      normalizeHexColor(detail.colors?.[key]) || SITE_BRANDING_DEFAULT_COLORS[key],
    ])
  );

  const items = Array.isArray(detail.items) ? detail.items : [];

  const logo = toImageSlot(detail.logo, detail.logoUrl);

  return {
    logo,
    savedLogoKey: logo.key,
    heading: detail.heading || '',
    colors,
    values: items.slice(0, SITE_BRANDING_MAX_VALUES).map((item) => ({
      id: createLocalId(),
      title: item?.title || '',
      icon: toImageSlot(item?.icon, item?.iconUrl || item?.url),
    })),
  };
}

function hasBrandingIcon(value) {
  return Boolean(value?.icon?.key || value?.icon?.file);
}

function isBrandingValueFilled(value) {
  return Boolean(String(value?.title || '').trim() || hasBrandingIcon(value));
}

export function validateSiteBranding(form, branchId) {
  const errors = { values: {} };

  if (!branchId) {
    return { valid: false, message: 'Please select a site', errors: { ...errors, site: true } };
  }

  // A row is optional, but once anything is filled in it needs both an icon and a title.
  (form?.values || []).forEach((value) => {
    if (!isBrandingValueFilled(value)) return;
    const missingIcon = !hasBrandingIcon(value);
    const missingTitle = !String(value.title || '').trim();
    if (missingIcon || missingTitle) errors.values[value.id] = { icon: missingIcon, title: missingTitle };
  });

  if (Object.keys(errors.values).length) {
    return { valid: false, message: 'Please upload an icon and add a title for each value', errors };
  }

  // The colour fields only ever emit valid hex, so this is a safety net.
  const invalidColor = SITE_BRANDING_COLOR_FIELDS.find(
    ({ key }) => !HEX_COLOR_REGEX.test(form?.colors?.[key] || '')
  );
  if (invalidColor) {
    return { valid: false, message: `Please choose a valid ${invalidColor.label.toLowerCase()} colour`, errors };
  }

  return { valid: true, message: '', errors };
}

/** PUT /family-brand body. Images are sent as S3 keys only. */
export function buildSiteBrandingPayload(form, branchId) {
  return {
    branchId,
    logo: form?.logo?.key || '',
    // True only when the site had a saved logo and the user removed it without picking a new one.
    removeLogo: Boolean(form?.savedLogoKey) && !form?.logo?.key,
    heading: String(form?.heading || '').trim(),
    items: (form?.values || []).filter(isBrandingValueFilled).map((value) => ({
      title: String(value.title || '').trim(),
      icon: value.icon?.key || '',
    })),
    colors: Object.fromEntries(
      SITE_BRANDING_COLOR_FIELDS.map(({ key }) => [
        key,
        normalizeHexColor(form?.colors?.[key]) || SITE_BRANDING_DEFAULT_COLORS[key],
      ])
    ),
  };
}

/**
 * The site brand as returned inside the newsletter detail (`detail.brand`), normalised
 * for the editor preview. Images here are full links, so they are shown as-is.
 * A missing brand gives the defaults, so older newsletters still render.
 */
export function hydrateNewsletterBrand(brand) {
  const colors = Object.fromEntries(
    SITE_BRANDING_COLOR_FIELDS.map(({ key }) => [
      key,
      normalizeHexColor(brand?.colors?.[key]) || SITE_BRANDING_DEFAULT_COLORS[key],
    ])
  );

  const items = (Array.isArray(brand?.items) ? brand.items : [])
    .filter((item) => String(item?.title || '').trim())
    .slice(0, SITE_BRANDING_MAX_VALUES)
    .map((item) => ({ title: String(item.title).trim(), icon: item.icon || '' }));

  return {
    logo: brand?.hasLogo === false ? '' : brand?.logo || '',
    heading: String(brand?.heading || '').trim() || 'Our values',
    items,
    colors,
  };
}

// ----------------------------------------------------------------------

export function getAllowedNewsletterMonths() {
  const current = dayjs();
  const previous = current.subtract(1, 'month');

  return [
    { value: current.format('YYYY-MM'), label: current.format('MMMM YYYY') },
    { value: previous.format('YYYY-MM'), label: previous.format('MMMM YYYY') },
  ];
}

export function getNewsletterId(item) {
  return item?.newsletterId || item?._id || '';
}

export function canDeleteNewsletter(status) {
  return status !== 'sent';
}

export function canCancelNewsletter(status) {
  return status === 'scheduled';
}

export function getNewsletterStatusColor(status) {
  if (status === 'sent') return 'success';
  if (status === 'scheduled') return 'warning';
  if (status === 'sending') return 'info';
  return 'default';
}

export function toDateInput(value) {
  if (!value) return '';
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : '';
}

export function emptyNewsletterForm() {
  return {
    title: '',
    template: 'classic',
    sections: {
      welcome: true,
      highlights: true,
      comingUp: true,
      notices: true,
      newResidents: true,
      gallery: true,
      values: true,
    },
    welcome: { text: '', signedBy: '' },
    highlights: [],
    comingUp: [],
    notices: [],
    newResidents: [],
    gallery: [],
    footer: { homeName: '', address: '', phone: '', email: '' },
    delivery: { inApp: false, email: false, pdf: false },
  };
}

export function hydrateNewsletterForm(detail) {
  const defaults = emptyNewsletterForm();
  if (!detail) return defaults;

  return {
    title: detail.title || defaults.title,
    template: detail.template || 'classic',
    sections: { ...defaults.sections, ...(detail.sections || {}) },
    welcome: {
      text: detail.welcome?.text || '',
      signedBy: detail.welcome?.signedBy || '',
    },
    highlights: Array.isArray(detail.highlights) ? detail.highlights : [],
    comingUp: Array.isArray(detail.comingUp) ? detail.comingUp : [],
    notices: Array.isArray(detail.notices) ? detail.notices : [],
    newResidents: Array.isArray(detail.newResidents) ? detail.newResidents : [],
    gallery: Array.isArray(detail.gallery) ? detail.gallery : [],
    footer: {
      homeName: detail.footer?.homeName || detail.homeName || '',
      address: detail.footer?.address || '',
      phone: detail.footer?.phone || '',
      email: detail.footer?.email || '',
    },
    delivery: {
      inApp: Boolean(detail.delivery?.inApp),
      email: Boolean(detail.delivery?.email),
      pdf: Boolean(detail.delivery?.pdf),
    },
  };
}

function isBlank(value) {
  return !String(value || '').trim();
}

export function isIncompleteNotice(item) {
  return isBlank(item?.title) || isBlank(item?.body);
}

export function isIncompleteEvent(item) {
  return isBlank(toDateInput(item?.date)) || isBlank(item?.time) || isBlank(item?.title);
}

export function validateNewsletterForm(form) {
  const errors = { notices: {}, comingUp: {} };

  if (isBlank(form?.title)) {
    return { valid: false, message: 'Please enter a newsletter title', errors: { ...errors, title: true } };
  }

  if (form?.sections?.comingUp) {
    (form.comingUp || []).forEach((item, index) => {
      if (!isIncompleteEvent(item)) return;
      errors.comingUp[index] = {
        date: isBlank(toDateInput(item?.date)),
        time: isBlank(item?.time),
        title: isBlank(item?.title),
      };
    });

    const firstInvalid = Object.keys(errors.comingUp)[0];
    if (firstInvalid != null) {
      return {
        valid: false,
        message: `Please fill date, time and title for event ${Number(firstInvalid) + 1}`,
        errors,
      };
    }
  }

  if (form?.sections?.notices) {
    (form.notices || []).forEach((item, index) => {
      if (!isIncompleteNotice(item)) return;
      errors.notices[index] = {
        title: isBlank(item?.title),
        body: isBlank(item?.body),
      };
    });

    const firstInvalid = Object.keys(errors.notices)[0];
    if (firstInvalid != null) {
      return {
        valid: false,
        message: `Please fill title and body for notice ${Number(firstInvalid) + 1}`,
        errors,
      };
    }
  }

  return { valid: true, message: '', errors };
}

export function buildNewsletterUpdatePayload(form) {
  return {
    title: form.title,
    template: form.template || 'classic',
    sections: form.sections,
    welcome: {
      text: form.welcome?.text || '',
      signedBy: form.welcome?.signedBy || '',
    },
    highlights: (form.highlights || []).map((item) => ({
      postId: item.postId,
      title: item.title || '',
      text: item.text || '',
      mediaId: item.mediaId,
    })),
    comingUp: (form.comingUp || []).map((item) => ({
      date: toDateInput(item.date),
      time: item.time || '',
      title: item.title || '',
      description: item.description || '',
      category: item.category || '',
    })),
    notices: (form.notices || []).map((item) => ({
      title: item.title || '',
      body: item.body || '',
    })),
    newResidentIds: (form.newResidents || [])
      .map((item) => item.residentId || item.value)
      .filter(Boolean),
    gallery: (form.gallery || []).map((item) => ({
      mediaId: item.mediaId,
      caption: item.caption || '',
    })),
    footer: {
      homeName: form.footer?.homeName || '',
      address: form.footer?.address || '',
      phone: form.footer?.phone || '',
      email: form.footer?.email || '',
    },
    delivery: {
      inApp: Boolean(form.delivery?.inApp),
      email: Boolean(form.delivery?.email),
      pdf: Boolean(form.delivery?.pdf),
    },
  };
}
