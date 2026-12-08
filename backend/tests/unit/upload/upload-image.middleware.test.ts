import express, { Express, NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppError } from '../../../src/domain/errors/app-error';
import { MAX_IMAGE_SIZE_BYTES } from '../../../src/presentation/constants/upload.constants';
import { createImageUploadMiddleware } from '../../../src/presentation/middlewares/upload-image.middleware';
import {
  GIF_IMAGE,
  JPEG_IMAGE,
  PNG_IMAGE,
  TEXT_FILE,
  WEBP_IMAGE,
  oversizedPng,
} from '../../support/image-fixtures';

function createApp(): Express {
  const app = express();

  app.post('/upload', createImageUploadMiddleware('thumb'), (req: Request, res: Response) => {
    res.status(200).json({ size: req.file?.size, title: req.body.title });
  });

  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ code: error.code, message: error.message });
      return;
    }

    next(error);
  });

  return app;
}

describe('createImageUploadMiddleware', () => {
  const app = createApp();

  it.each([
    ['image/png', 'thumb.png', PNG_IMAGE],
    ['image/jpeg', 'thumb.jpg', JPEG_IMAGE],
    ['image/webp', 'thumb.webp', WEBP_IMAGE],
  ])('accepts %s and keeps text fields', async (contentType, filename, buffer) => {
    const response = await request(app)
      .post('/upload')
      .field('title', 'Borscht')
      .attach('thumb', buffer, { filename, contentType });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ size: buffer.length, title: 'Borscht' });
  });

  it('rejects a multipart request without a file', async () => {
    const response = await request(app).post('/upload').field('title', 'Borscht');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'BAD_REQUEST', message: 'Image file is required' });
  });

  it('rejects a json body', async () => {
    const response = await request(app).post('/upload').send({ title: 'Borscht' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'BAD_REQUEST', message: 'Image file is required' });
  });

  it('rejects a gif', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('thumb', GIF_IMAGE, { filename: 'thumb.gif', contentType: 'image/gif' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('BAD_REQUEST');
  });

  it('rejects content that does not match the declared type', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('thumb', TEXT_FILE, { filename: 'thumb.png', contentType: 'image/png' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      code: 'BAD_REQUEST',
      message: 'Image content does not match an allowed type',
    });
  });

  it('rejects a jpeg declared as png', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('thumb', JPEG_IMAGE, { filename: 'thumb.png', contentType: 'image/png' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Image content does not match an allowed type');
  });

  it('rejects an image above the size limit', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('thumb', oversizedPng(MAX_IMAGE_SIZE_BYTES + 1), {
        filename: 'thumb.png',
        contentType: 'image/png',
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'BAD_REQUEST', message: 'Image must not exceed 5 MB' });
  });

  it('rejects two files', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('thumb', PNG_IMAGE, { filename: 'a.png', contentType: 'image/png' })
      .attach('thumb', PNG_IMAGE, { filename: 'b.png', contentType: 'image/png' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('BAD_REQUEST');
  });

  it('rejects a file under an unexpected field name', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('image', PNG_IMAGE, { filename: 'thumb.png', contentType: 'image/png' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('BAD_REQUEST');
  });

  it('rejects too many text fields', async () => {
    const pending = request(app).post('/upload');
    for (let index = 0; index < 25; index += 1) {
      pending.field(`field${index}`, 'x');
    }

    const response = await pending.attach('thumb', PNG_IMAGE, {
      filename: 'thumb.png',
      contentType: 'image/png',
    });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('BAD_REQUEST');
  });
});
