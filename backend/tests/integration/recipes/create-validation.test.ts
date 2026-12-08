import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import { oversizedPng, PNG_IMAGE, TEXT_FILE } from '../../support/image-fixtures';
import {
  buildTestApp,
  CatalogRefs,
  disconnectDatabase,
  postRecipe,
  recipeFields,
  RegisteredUser,
  registerUser,
  seedRefs,
  UploadFile,
} from '../support/test-app';

const PUBLISHED_IMAGE_LIMIT_BYTES = 5 * 1024 * 1024;

const { app, storage } = buildTestApp();

let refs: CatalogRefs;
let author: RegisteredUser;

beforeAll(async () => {
  refs = await seedRefs(app);
  author = await registerUser(app, 'validator');
});

afterAll(async () => {
  await disconnectDatabase();
});

async function expectRejected(
  fields: Partial<Record<string, string>>,
  files?: UploadFile[],
): Promise<Record<string, unknown>> {
  const uploadsBefore = storage.uploads.length;

  const response = await postRecipe(app, author.token, fields, files).expect(400);

  expect(response.body.status).toBe('error');
  expect(storage.uploads).toHaveLength(uploadsBefore);
  await expect(prismaClient.recipe.count({ where: { ownerId: author.user.id } })).resolves.toBe(0);

  return response.body;
}

describe('POST /api/recipes payload validation', () => {
  it('rejects an invalid multipart payload with exact field details before uploading', async () => {
    const fields: Partial<Record<string, string>> = {
      ...recipeFields(refs, { title: '   ', time: '0' }),
    };
    delete fields.ingredients;

    const body = await expectRejected(fields);

    expect(body).toEqual({
      status: 'error',
      code: 'BAD_REQUEST',
      message: 'Validation failed',
      details: [
        { path: 'body.title', message: 'String must contain at least 1 character(s)' },
        { path: 'body.time', message: 'Number must be greater than or equal to 1' },
        { path: 'body.ingredients', message: 'Required' },
      ],
    });
  });
});

describe('POST /api/recipes image validation', () => {
  it('rejects text declared as png before uploading', async () => {
    const body = await expectRejected(recipeFields(refs), [
      { buffer: TEXT_FILE, filename: 'dish.png', contentType: 'image/png' },
    ]);

    expect(body.message).toBe('Image content does not match an allowed type');
  });

  it('rejects a file over the published 5 MB limit', async () => {
    const body = await expectRejected(recipeFields(refs), [
      {
        buffer: oversizedPng(PUBLISHED_IMAGE_LIMIT_BYTES + 1),
        filename: 'dish.png',
        contentType: 'image/png',
      },
    ]);

    expect(body.message).toBe('Image must not exceed 5 MB');
  });

  it('rejects a file sent under an unexpected field name', async () => {
    const uploadsBefore = storage.uploads.length;

    await postRecipe(app, author.token, recipeFields(refs), [])
      .attach('photo', PNG_IMAGE, { filename: 'dish.png', contentType: 'image/png' })
      .expect(400);

    expect(storage.uploads).toHaveLength(uploadsBefore);
  });
});
