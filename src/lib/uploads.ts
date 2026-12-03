export const ALLOWED_IMAGE_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".tif",
  ".tiff",
  ".webp",
] as const;

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

/** Shared client/server guard so the dropzone and the mock API agree. */
export function validateImageFile(file: { name: string; size: number }): string | null {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_IMAGE_EXTENSIONS.some((extension) =>
    lowerName.endsWith(extension)
  );

  if (!hasAllowedExtension) {
    return `Unsupported file type. Use ${ALLOWED_IMAGE_EXTENSIONS.join(", ")}.`;
  }

  if (file.size <= 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return "The selected file is larger than the 50 MB limit.";
  }

  return null;
}
