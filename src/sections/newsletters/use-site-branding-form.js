import { useEffect, useMemo, useRef, useState } from 'react';

import { toast } from 'src/components/snackbar';
import { useGetFamilyBrandQuery, useUpdateFamilyBrandMutation } from 'src/store/Reducer/family-brand-api';
import { useUploadImageMutation } from 'src/store/Reducer/upload-api';

import {
  SITE_BRANDING_DEFAULT_COLORS,
  buildSiteBrandingPayload,
  emptyBrandingValue,
  emptyImageSlot,
  emptySiteBranding,
  hydrateSiteBranding,
  validateSiteBranding,
} from './utils';

// ----------------------------------------------------------------------

const EMPTY_ERRORS = { values: {} };

const isHttpUrl = (value) => /^https?:\/\//i.test(String(value || ''));

// Identifies an image slot for change tracking: its saved key, or the picked (not yet uploaded) file.
const slotSignature = (slot) => {
  if (slot?.key) return slot.key;
  if (slot?.file) return `file:${slot.file.name}:${slot.file.size}:${slot.file.lastModified}`;
  return '';
};

// Everything that would be saved, so `dirty` is true only for real changes.
const brandingSnapshot = (form) =>
  JSON.stringify({
    logo: slotSignature(form?.logo),
    heading: String(form?.heading || '').trim(),
    colors: form?.colors || {},
    values: (form?.values || [])
      .map((value) => ({ title: String(value.title || '').trim(), icon: slotSignature(value.icon) }))
      .filter((value) => value.title || value.icon),
  });

/**
 * Load, edit and save one site's branding (GET/PUT family-brand).
 * Shared by the Newsletter branding modal and the branding panel in the newsletter editor.
 *
 * Images picked by the user stay local (preview only) until `save()`, which uploads
 * them to S3 and sends only the object keys.
 */
export function useSiteBrandingForm({ organizationId, branchId, enabled = true, onSaved }) {
  const [form, setForm] = useState(emptySiteBranding());
  // The last loaded/saved state: used for `dirty` and `discard()`.
  const [baselineForm, setBaselineForm] = useState(emptySiteBranding());
  const [errors, setErrors] = useState(EMPTY_ERRORS);
  const [loaded, setLoaded] = useState(false);
  // One flag for the whole save (upload → PUT), so the UI doesn't flicker between steps.
  const [submitting, setSubmitting] = useState(false);

  const [uploadImage] = useUploadImageMutation();
  const [updateFamilyBrand, { isLoading: savingBrand }] = useUpdateFamilyBrandMutation();
  const saving = submitting || savingBrand;

  const {
    currentData: savedBrand,
    isFetching,
    isError: loadFailed,
    error: loadError,
    startedTimeStamp,
  } = useGetFamilyBrandQuery(
    { organizationId, branchId },
    { skip: !enabled || !organizationId || !branchId, refetchOnMountOrArgChange: true }
  );

  // A new site (or re-enabling, e.g. reopening the modal) starts empty until its branding loads.
  const hydratedFor = useRef('');
  // After our own save, the refetch it triggers must not replace the form (that would swap
  // local image previews for remote ones and blink).
  const skipNextHydrate = useRef(false);
  useEffect(() => {
    if (!enabled) return;
    hydratedFor.current = '';
    skipNextHydrate.current = false;
    const empty = emptySiteBranding();
    setForm(empty);
    setBaselineForm(empty);
    setErrors(EMPTY_ERRORS);
    setLoaded(false);
    setSubmitting(false);
  }, [enabled, branchId]);

  // Fill the form once per finished load of the site.
  useEffect(() => {
    if (!enabled || !branchId || saving || isFetching || !startedTimeStamp) return;
    const loadKey = `${branchId}:${startedTimeStamp}`;
    if (hydratedFor.current === loadKey) return;

    if (loadFailed) {
      hydratedFor.current = loadKey;
      // 404 = this site has no branding yet, so it simply starts empty.
      if (loadError?.status === 404) {
        setLoaded(true);
      } else {
        toast.error(loadError?.data?.message || 'Unable to load newsletter branding');
      }
      return;
    }

    if (savedBrand === undefined) return;
    hydratedFor.current = loadKey;
    if (skipNextHydrate.current) {
      skipNextHydrate.current = false;
      return;
    }
    const next = hydrateSiteBranding(savedBrand);
    setForm(next);
    setBaselineForm(next);
    setErrors(EMPTY_ERRORS);
    setLoaded(true);
  }, [enabled, branchId, saving, isFetching, loadFailed, loadError, savedBrand, startedTimeStamp]);

  const values = form.values || [];
  const colors = { ...SITE_BRANDING_DEFAULT_COLORS, ...form.colors };
  const dirty = useMemo(
    () => brandingSnapshot(form) !== brandingSnapshot(baselineForm),
    [form, baselineForm]
  );
  const hasErrors = Boolean(errors.site || Object.keys(errors.values || {}).length);

  // ---- editing -------------------------------------------------------

  const updateForm = (patch) => {
    setForm((current) => ({ ...current, ...patch }));
    // Re-check only after a failed save, so errors clear as the user fixes them.
    if (hasErrors) setErrors(validateSiteBranding({ ...form, ...patch }, branchId).errors);
  };

  const setLogo = (updater) => setForm((current) => ({ ...current, logo: updater(current.logo) }));

  const setValueIcon = (id) => (updater) =>
    setForm((current) => ({
      ...current,
      values: (current.values || []).map((value) =>
        value.id === id ? { ...value, icon: updater(value.icon) } : value
      ),
    }));

  // Picking an image only keeps the file for a local preview; it is uploaded on save.
  const selectImage = (file, updateSlot) => {
    if (file) updateSlot(() => ({ ...emptyImageSlot(), file }));
  };

  const selectLogo = (file) => selectImage(file, setLogo);
  const removeLogo = () => setLogo(() => emptyImageSlot());
  const selectValueIcon = (id, file) => selectImage(file, setValueIcon(id));
  const removeValueIcon = (id) => setValueIcon(id)(() => emptyImageSlot());

  const setColor = (key, hex) => updateForm({ colors: { ...colors, [key]: hex } });
  const resetColors = () => updateForm({ colors: { ...SITE_BRANDING_DEFAULT_COLORS } });

  const updateValue = (id, patch) =>
    updateForm({ values: values.map((value) => (value.id === id ? { ...value, ...patch } : value)) });

  const removeValue = (id) => updateForm({ values: values.filter((value) => value.id !== id) });

  const addValue = () => {
    const last = values.at(-1);
    if (last && (!String(last.title || '').trim() || !(last.icon?.key || last.icon?.file))) {
      toast.error('Please upload an icon and add a title before adding another value');
      return;
    }
    updateForm({ values: [...values, emptyBrandingValue()] });
  };

  const discard = () => {
    setForm(baselineForm);
    setErrors(EMPTY_ERRORS);
  };

  // ---- saving --------------------------------------------------------

  // Uploads a slot's pending file (a file with no key yet) and adds its S3 key. The local
  // file is kept so previews don't reload; a retry after a failed save never re-uploads.
  const uploadPendingImage = async (slot) => {
    if (!slot?.file || slot.key) return slot;
    const uploaded = await uploadImage(slot.file).unwrap();
    if (!uploaded?.key) throw new Error('Image upload did not return a file key');
    return { ...slot, key: uploaded.key, url: uploaded.fileUrl || uploaded.url || '' };
  };

  /**
   * Validate → upload new images → PUT. Returns the API result, or null when it didn't save.
   * `keepBusy`: leave the busy state on after success (the modal closes right after).
   */
  const save = async ({ keepBusy = false } = {}) => {
    const validation = validateSiteBranding(form, branchId);
    setErrors(validation.errors);
    if (!validation.valid) {
      toast.error(validation.message);
      return null;
    }

    setSubmitting(true);

    let savedForm = form;
    try {
      const [nextLogo, ...nextIcons] = await Promise.all([
        uploadPendingImage(form.logo),
        ...values.map((value) => uploadPendingImage(value.icon)),
      ]);
      savedForm = {
        ...form,
        logo: nextLogo || emptyImageSlot(),
        values: values.map((value, index) => ({ ...value, icon: nextIcons[index] || emptyImageSlot() })),
      };
      setForm(savedForm);
    } catch (error) {
      toast.error(error?.data?.message || error?.error || error?.message || 'Unable to upload images');
      setSubmitting(false);
      return null;
    }

    try {
      const payload = buildSiteBrandingPayload(savedForm, branchId);
      const result = await updateFamilyBrand({ organizationId, ...payload }).unwrap();
      toast.success(result?.message || 'Newsletter branding saved');

      // What was saved is the new baseline; the logo key now on the server is the saved one.
      const nextBaseline = { ...savedForm, savedLogoKey: savedForm.logo?.key || '' };
      setForm(nextBaseline);
      setBaselineForm(nextBaseline);
      skipNextHydrate.current = true;
      if (!keepBusy) setSubmitting(false);
      onSaved?.(result);
      return result ?? {};
    } catch (error) {
      // The API error is already shown by the base query; only explain non-API failures.
      if (!error?.status) toast.error(error?.message || 'Unable to save newsletter branding');
      setSubmitting(false);
      return null;
    }
  };

  // ---- live preview --------------------------------------------------

  // Object URLs for picked files, cached per File so previews don't reload on every keystroke.
  const fileUrls = useRef(new Map());
  const getFileUrl = (file) => {
    if (!fileUrls.current.has(file)) fileUrls.current.set(file, URL.createObjectURL(file));
    return fileUrls.current.get(file);
  };

  useEffect(() => {
    const live = new Set([form.logo?.file, ...(form.values || []).map((value) => value.icon?.file)].filter(Boolean));
    fileUrls.current.forEach((url, file) => {
      if (!live.has(file)) {
        URL.revokeObjectURL(url);
        fileUrls.current.delete(file);
      }
    });
  }, [form]);

  useEffect(() => {
    const urls = fileUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const slotPreviewUrl = (slot) => {
    if (slot?.file) return getFileUrl(slot.file);
    return slot?.url || (isHttpUrl(slot?.key) ? slot.key : '');
  };

  // Same shape as `hydrateNewsletterBrand`, for NewsletterPreviewPaper.
  const previewBrand = {
    logo: slotPreviewUrl(form.logo),
    heading: String(form.heading || '').trim() || 'Our values',
    items: values
      .filter((value) => String(value.title || '').trim())
      .map((value) => ({ title: String(value.title).trim(), icon: slotPreviewUrl(value.icon) })),
    colors,
  };

  return {
    form,
    values,
    colors,
    logo: form.logo || emptyImageSlot(),
    errors,
    setErrors,
    loaded,
    // Only the first load of a site counts: the refetch after saving must not disable the
    // fields or show "Loading…" (that would blink).
    loading: isFetching && !loaded && !saving,
    saving,
    dirty,
    updateForm,
    selectLogo,
    removeLogo,
    selectValueIcon,
    removeValueIcon,
    setColor,
    resetColors,
    addValue,
    updateValue,
    removeValue,
    discard,
    save,
    previewBrand,
  };
}
