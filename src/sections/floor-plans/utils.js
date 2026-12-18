const ALLOWED_IMAGE_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

// Max size of the floor plan file the user selects (PDF or image), checked before any PDF conversion.
export const MAX_FLOOR_PLAN_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const FLOOR_PLAN_FILE_TOO_LARGE_MESSAGE =
  'The file is larger than 5 MB. Please upload a PDF or image of 5 MB or less.';

export function isFloorPlanFileTooLarge(file) {
  return Boolean(file) && file.size > MAX_FLOOR_PLAN_FILE_SIZE;
}

export function isPdfFile(file) {
  if (!file) return false;
  const name = file?.name?.toLowerCase() || '';
  return name.endsWith('.pdf') || file?.type === 'application/pdf';
}

export async function isAllowedPdfFile(file) {
  if (!file || !isPdfFile(file)) return false;
  try {
    const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    const headerText = new TextDecoder().decode(header);
    return headerText.includes('%PDF-');
  } catch (error) {
    return true;
  }
}

export async function isAllowedFloorPlanFile(file) {
  if (!file) return false;
  if (isPdfFile(file)) {
    return isAllowedPdfFile(file);
  }
  return isAllowedFloorPlanImage(file);
}

export async function isAllowedFloorPlanImage(file) {
  const extension = `.${file?.name?.split('.').pop()?.toLowerCase() || ''}`;
  const expectedType = ALLOWED_IMAGE_TYPES[extension];

  if (!file || !expectedType || (file.type && file.type !== expectedType)) return false;

  const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const headerText = new TextDecoder().decode(header);
  if (headerText.includes('%PDF-')) return false;

  if (extension === '.jpg' || extension === '.jpeg') {
    return header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  }

  if (extension === '.png') {
    return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
      (byte, index) => header[index] === byte
    );
  }

  return (
    extension === '.webp' &&
    headerText.slice(0, 4) === 'RIFF' &&
    headerText.slice(8, 12) === 'WEBP'
  );
}