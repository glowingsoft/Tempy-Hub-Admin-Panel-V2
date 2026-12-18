// Shared image handling for the General Directory "Add People" / "Edit People Details" dialogs.
// The avatar field holds either the saved image URL (string) or a newly picked File.

export const PERSON_IMAGE_MAX_SIZE = 3145728; // 3 MB

// Uploads a newly picked image with POST /upload/s3 (useUploadImageMutation) and returns its
// S3 object key — the external-people API takes the key in `photoUrl` and returns the full URL.
// Returns undefined when the value is not a new File (nothing to upload).
export async function uploadPersonImage(value, uploadImage) {
  if (!(value instanceof File)) return undefined;

  if (!value.type?.toLowerCase().startsWith('image/') || value.size > PERSON_IMAGE_MAX_SIZE) {
    throw new Error('Choose an image no larger than 3 MB.');
  }

  const uploaded = await uploadImage(value).unwrap();
  if (!uploaded?.key) {
    throw new Error('The image upload did not return an object key.');
  }
  return uploaded.key;
}
