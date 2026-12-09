import { describe, expect, it, vi } from 'vitest';
import { CloudinaryStorageService } from '../../../src/infrastructure/storage/cloudinary-storage.service';

const CONFIG = { cloudName: 'demo-cloud', apiKey: 'demo-key', apiSecret: 'demo-secret' };
const LOGGER = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
const PUBLIC_ID = 'foodies/recipes/cccccccccccccccccccccccc';
const BASE = 'https://res.cloudinary.com/demo-cloud/image/upload';

describe('CloudinaryStorageService.isManagedImageUrl', () => {
  const service = new CloudinaryStorageService(CONFIG, LOGGER);

  it.each([
    ['a versioned png', `${BASE}/v1712345678/${PUBLIC_ID}.png`],
    ['a versioned jpg', `${BASE}/v1/${PUBLIC_ID}.jpg`],
    ['an unversioned webp', `${BASE}/${PUBLIC_ID}.webp`],
  ])('accepts %s uploaded under the recipe public id', (_label, url) => {
    expect(service.isManagedImageUrl(url, PUBLIC_ID)).toBe(true);
  });

  it.each([
    ['a legacy seed image', 'https://ftp.goit.study/img/so-yummy/preview/Borscht.jpg'],
    ['another recipe', `${BASE}/v1/foodies/recipes/dddddddddddddddddddddddd.png`],
    ['another cloud', `https://res.cloudinary.com/other-cloud/image/upload/v1/${PUBLIC_ID}.png`],
    [
      'a lookalike host',
      `https://res.cloudinary.com.example.test/demo-cloud/image/upload/v1/${PUBLIC_ID}.png`,
    ],
    ['plain http', `http://res.cloudinary.com/demo-cloud/image/upload/v1/${PUBLIC_ID}.png`],
    ['a transformed delivery', `${BASE}/w_200/v1/${PUBLIC_ID}.png`],
    ['a video asset', `https://res.cloudinary.com/demo-cloud/video/upload/v1/${PUBLIC_ID}.png`],
    ['an unsupported format', `${BASE}/v1/${PUBLIC_ID}.gif`],
    ['a nested public id', `${BASE}/v1/${PUBLIC_ID}/extra.png`],
    ['a malformed url', 'not a url'],
  ])('rejects %s', (_label, url) => {
    expect(service.isManagedImageUrl(url, PUBLIC_ID)).toBe(false);
  });

  it('never claims ownership when storage is not configured', () => {
    const unconfigured = new CloudinaryStorageService({ ...CONFIG, apiSecret: '' }, LOGGER);

    expect(unconfigured.isManagedImageUrl(`${BASE}/v1/${PUBLIC_ID}.png`, PUBLIC_ID)).toBe(false);
  });
});
