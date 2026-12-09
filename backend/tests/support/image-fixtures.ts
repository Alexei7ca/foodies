const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff, 0xe0];

function withPayload(header: number[], size = 64): Buffer {
  const buffer = Buffer.alloc(Math.max(size, header.length + 8), 0x11);
  Buffer.from(header).copy(buffer, 0);
  return buffer;
}

export const PNG_IMAGE = withPayload(PNG_SIGNATURE);
export const JPEG_IMAGE = withPayload(JPEG_SIGNATURE);
export const WEBP_IMAGE = ((): Buffer => {
  const buffer = Buffer.alloc(64, 0x11);
  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(56, 4);
  buffer.write('WEBP', 8, 'ascii');
  buffer.write('VP8 ', 12, 'ascii');
  return buffer;
})();
export const GIF_IMAGE = Buffer.from('GIF89a', 'ascii');
export const TEXT_FILE = Buffer.from('plain text pretending to be an image', 'utf-8');

export function oversizedPng(bytes: number): Buffer {
  return withPayload(PNG_SIGNATURE, bytes);
}
