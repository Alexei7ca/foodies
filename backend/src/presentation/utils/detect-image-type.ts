import { ImageMimeType } from '../constants/upload.constants';

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF_MARKER = 'RIFF';
const WEBP_MARKER = 'WEBP';
const WEBP_MARKER_OFFSET = 8;

function startsWith(buffer: Buffer, signature: number[]): boolean {
  return (
    buffer.length >= signature.length && signature.every((byte, index) => buffer[index] === byte)
  );
}

function isWebp(buffer: Buffer): boolean {
  const markerEnd = WEBP_MARKER_OFFSET + WEBP_MARKER.length;

  return (
    buffer.length >= markerEnd &&
    buffer.toString('ascii', 0, RIFF_MARKER.length) === RIFF_MARKER &&
    buffer.toString('ascii', WEBP_MARKER_OFFSET, markerEnd) === WEBP_MARKER
  );
}

export function detectImageType(buffer: Buffer): ImageMimeType | null {
  if (startsWith(buffer, JPEG_SIGNATURE)) {
    return 'image/jpeg';
  }

  if (startsWith(buffer, PNG_SIGNATURE)) {
    return 'image/png';
  }

  if (isWebp(buffer)) {
    return 'image/webp';
  }

  return null;
}
