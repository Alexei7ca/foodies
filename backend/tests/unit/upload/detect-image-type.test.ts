import { describe, expect, it } from 'vitest';
import { detectImageType } from '../../../src/presentation/utils/detect-image-type';
import {
  GIF_IMAGE,
  JPEG_IMAGE,
  PNG_IMAGE,
  TEXT_FILE,
  WEBP_IMAGE,
} from '../../support/image-fixtures';

describe('detectImageType', () => {
  it.each([
    ['image/jpeg', JPEG_IMAGE],
    ['image/png', PNG_IMAGE],
    ['image/webp', WEBP_IMAGE],
  ])('detects %s from magic bytes', (expected, buffer) => {
    expect(detectImageType(buffer)).toBe(expected);
  });

  it.each([
    ['gif', GIF_IMAGE],
    ['text', TEXT_FILE],
    ['empty buffer', Buffer.alloc(0)],
    ['truncated png signature', PNG_IMAGE.subarray(0, 4)],
    ['riff without webp marker', Buffer.from('RIFF\u0000\u0000\u0000\u0000WAVEfmt ', 'ascii')],
  ])('returns null for %s', (_label, buffer) => {
    expect(detectImageType(buffer)).toBeNull();
  });
});
