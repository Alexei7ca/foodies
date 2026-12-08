import { Writable } from 'node:stream';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/domain/errors/app-error';
import { CloudinaryStorageService } from '../../../src/infrastructure/storage/cloudinary-storage.service';
import { PNG_IMAGE } from '../../support/image-fixtures';

type UploadCallback = (error?: { message: string }, result?: Record<string, unknown>) => void;

const { uploadStream, destroy } = vi.hoisted(() => ({
  uploadStream: vi.fn(),
  destroy: vi.fn(),
}));

vi.mock('cloudinary', () => ({
  v2: { uploader: { upload_stream: uploadStream, destroy } },
}));

const CONFIG = { cloudName: 'demo-cloud', apiKey: 'demo-key', apiSecret: 'demo-secret' };
const CREDENTIALS = { cloud_name: 'demo-cloud', api_key: 'demo-key', api_secret: 'demo-secret' };

function respondToUpload(error?: { message: string }, result?: Record<string, unknown>): Buffer[] {
  const written: Buffer[] = [];

  uploadStream.mockImplementation((_options: unknown, callback: UploadCallback) => {
    return new Writable({
      write(chunk: Buffer, _encoding, done): void {
        written.push(chunk);
        done();
      },
      final(done): void {
        callback(error, result);
        done();
      },
    });
  });

  return written;
}

describe('CloudinaryStorageService', () => {
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };

  beforeEach(() => {
    uploadStream.mockReset();
    destroy.mockReset();
    logger.error.mockReset();
  });

  it('uploads the buffer with restrictive options and maps the result', async () => {
    const written = respondToUpload(undefined, {
      secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/recipes/abc.png',
      public_id: 'recipes/abc',
    });
    const service = new CloudinaryStorageService(CONFIG, logger);

    const result = await service.uploadImage({
      buffer: PNG_IMAGE,
      folder: 'recipes',
      fileName: 'abc',
    });

    expect(result).toEqual({
      url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/recipes/abc.png',
      publicId: 'recipes/abc',
    });
    expect(uploadStream).toHaveBeenCalledWith(
      {
        ...CREDENTIALS,
        public_id: 'recipes/abc',
        overwrite: false,
        resource_type: 'image',
        allowed_formats: ['jpg', 'png', 'webp'],
      },
      expect.any(Function),
    );
    expect(Buffer.concat(written)).toEqual(PNG_IMAGE);
  });

  it('lets Cloudinary name the asset inside the folder when no file name is given', async () => {
    respondToUpload(undefined, {
      secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/recipes/generated.png',
      public_id: 'recipes/generated',
    });
    const service = new CloudinaryStorageService(CONFIG, logger);

    await service.uploadImage({ buffer: PNG_IMAGE, folder: 'recipes' });

    expect(uploadStream).toHaveBeenCalledWith(
      expect.objectContaining({ folder: 'recipes' }),
      expect.any(Function),
    );
    expect(uploadStream.mock.calls[0]?.[0]).not.toHaveProperty('public_id');
  });

  it('hides provider details behind a 502 and logs the original failure', async () => {
    const providerError = { message: 'Invalid signature for account demo-cloud' };
    respondToUpload(providerError);
    const service = new CloudinaryStorageService(CONFIG, logger);

    const error = await service
      .uploadImage({ buffer: PNG_IMAGE, folder: 'recipes' })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({
      statusCode: 502,
      code: 'STORAGE_UPLOAD_FAILED',
      message: 'Image upload failed',
    });
    expect(logger.error).toHaveBeenCalledWith('Cloudinary upload failed', providerError);
  });

  it('treats an empty upload result as a failed upload', async () => {
    respondToUpload();
    const service = new CloudinaryStorageService(CONFIG, logger);

    await expect(
      service.uploadImage({ buffer: PNG_IMAGE, folder: 'recipes' }),
    ).rejects.toMatchObject({ statusCode: 502, code: 'STORAGE_UPLOAD_FAILED' });
  });

  it.each(['ok', 'not found'])('treats destroy result "%s" as success', async (outcome) => {
    destroy.mockResolvedValue({ result: outcome });
    const service = new CloudinaryStorageService(CONFIG, logger);

    await expect(service.deleteImage('recipes/abc')).resolves.toBeUndefined();
    expect(destroy).toHaveBeenCalledWith('recipes/abc', {
      ...CREDENTIALS,
      resource_type: 'image',
      invalidate: true,
    });
  });

  it('throws when destroy reports an unexpected result', async () => {
    destroy.mockResolvedValue({ result: 'error' });
    const service = new CloudinaryStorageService(CONFIG, logger);

    await expect(service.deleteImage('recipes/abc')).rejects.toThrow(
      'Image deletion failed for "recipes/abc"',
    );
  });

  it('propagates destroy rejections', async () => {
    destroy.mockRejectedValue(new Error('Network down'));
    const service = new CloudinaryStorageService(CONFIG, logger);

    await expect(service.deleteImage('recipes/abc')).rejects.toThrow('Network down');
  });

  it.each(['cloudName', 'apiKey', 'apiSecret'])(
    'fails with 503 without touching the SDK when %s is empty',
    async (key) => {
      const service = new CloudinaryStorageService({ ...CONFIG, [key]: '' }, logger);

      const uploadError = await service
        .uploadImage({ buffer: PNG_IMAGE, folder: 'recipes' })
        .catch((error: unknown) => error);
      const deleteError = await service.deleteImage('recipes/abc').catch((error: unknown) => error);

      for (const error of [uploadError, deleteError]) {
        expect(error).toBeInstanceOf(AppError);
        expect(error).toMatchObject({ statusCode: 503, code: 'STORAGE_UNAVAILABLE' });
      }
      expect(uploadStream).not.toHaveBeenCalled();
      expect(destroy).not.toHaveBeenCalled();
    },
  );
});
