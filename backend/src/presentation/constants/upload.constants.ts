export const RECIPE_IMAGE_FIELD = 'thumb';

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type ImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_MULTIPART_FILES = 1;
export const MAX_MULTIPART_FIELDS = 20;
export const MAX_MULTIPART_FIELD_SIZE_BYTES = 64 * 1024;
export const MAX_MULTIPART_PARTS = 30;
