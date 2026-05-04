const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

const formatBytes = (bytes: number) => {
  if (bytes >= 1024 * 1024) {
    return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
  }

  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${bytes} bytes`;
};

export const validateImageFile = (
  file: File,
  {
    fieldLabel = "\u0e23\u0e39\u0e1b\u0e20\u0e32\u0e1e",
    maxBytes = 5 * 1024 * 1024,
  }: {
    fieldLabel?: string;
    maxBytes?: number;
  } = {},
) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    throw new Error(`${fieldLabel}\u0e23\u0e2d\u0e07\u0e23\u0e31\u0e1a\u0e40\u0e09\u0e1e\u0e32\u0e30\u0e44\u0e1f\u0e25\u0e4c JPG, PNG, WEBP \u0e41\u0e25\u0e30 GIF`);
  }

  if (file.size <= 0) {
    throw new Error(`${fieldLabel}\u0e44\u0e21\u0e48\u0e16\u0e39\u0e01\u0e15\u0e49\u0e2d\u0e07`);
  }

  if (file.size > maxBytes) {
    throw new Error(`${fieldLabel}\u0e15\u0e49\u0e2d\u0e07\u0e21\u0e35\u0e02\u0e19\u0e32\u0e14\u0e44\u0e21\u0e48\u0e40\u0e01\u0e34\u0e19 ${formatBytes(maxBytes)}`);
  }
};

export const validateImageFiles = (
  files: Iterable<File>,
  options?: {
    fieldLabel?: string;
    maxBytes?: number;
  },
) => {
  for (const file of files) {
    validateImageFile(file, options);
  }
};

