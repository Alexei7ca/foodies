import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';

import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import { MAX_IMAGE_SIZE_BYTES } from '../../../src/presentation/constants/upload.constants';
import { PNG_IMAGE, TEXT_FILE, oversizedPng } from '../../support/image-fixtures';
import {
  addFavorite,
  bearer,
  buildTestApp,
  createRecipe,
  disconnectDatabase,
  randomHexId,
  registerUser,
  seedRefs,
} from '../support/test-app';

const { app, storage } = buildTestApp();

afterAll(disconnectDatabase);

describe('private profile endpoints', () => {
  it.each([
    ['get', '/api/users/current'],
    ['get', '/api/users/aaaaaaaaaaaaaaaaaaaaaaaa'],
    ['patch', '/api/users/avatars'],
  ] as const)('requires authentication for %s %s', async (method, path) => {
    await request(app)[method](path).expect(401);

    await request(app)[method](path).set('Authorization', 'Bearer invalid').expect(401);
  });

  it('returns zero counts and only safe fields for a new current user', async () => {
    const actor = await registerUser(app, 'profile-empty');

    const response = await request(app)
      .get('/api/users/current')
      .set('Authorization', bearer(actor.token))
      .expect(200);

    expect(response.body).toEqual({
      ...actor.user,
      recipesCount: 0,
      favoritesCount: 0,
      followersCount: 0,
      followingCount: 0,
    });
  });

  it('counts recipes, favorites and both directions of the social graph', async () => {
    const actor = await registerUser(app, 'profile-counts');
    const other = await registerUser(app, 'profile-other');
    const third = await registerUser(app, 'profile-third');
    const refs = await seedRefs(app);

    await createRecipe(app, actor.token, refs);

    await createRecipe(app, actor.token, refs);

    const recipe = await createRecipe(app, other.token, refs);

    await addFavorite(app, actor.token, recipe.id);

    await prismaClient.userFollower.createMany({
      data: [
        { followerId: actor.user.id, followingId: other.user.id },
        { followerId: other.user.id, followingId: actor.user.id },
        { followerId: third.user.id, followingId: actor.user.id },
      ],
    });

    const response = await request(app)
      .get('/api/users/current')
      .set('Authorization', bearer(actor.token))
      .expect(200);

    expect(response.body).toEqual({
      ...actor.user,
      recipesCount: 2,
      favoritesCount: 1,
      followersCount: 2,
      followingCount: 1,
    });

    const profile = await request(app)
      .get(`/api/users/${actor.user.id}`)
      .set('Authorization', bearer(other.token))
      .expect(200);

    expect(profile.body).toEqual({
      ...actor.user,
      recipesCount: 2,
      followersCount: 2,
      isFollowing: true,
    });

    const reverse = await request(app)
      .get(`/api/users/${third.user.id}`)
      .set('Authorization', bearer(actor.token))
      .expect(200);

    expect(reverse.body.isFollowing).toBe(false);
  });

  it('returns 400 for malformed ids and 404 for unknown users', async () => {
    const actor = await registerUser(app, 'profile-invalid');

    await request(app)
      .get('/api/users/invalid')
      .set('Authorization', bearer(actor.token))
      .expect(400);

    await request(app)
      .get(`/api/users/${randomHexId()}`)
      .set('Authorization', bearer(actor.token))
      .expect(404);
  });

  it('rejects a revoked token', async () => {
    const actor = await registerUser(app, 'profile-revoked');

    await request(app)
      .post('/api/auth/logout')
      .set('Authorization', bearer(actor.token))
      .expect(204);

    await request(app)
      .get('/api/users/current')
      .set('Authorization', bearer(actor.token))
      .expect(401);

    await request(app)
      .get(`/api/users/${actor.user.id}`)
      .set('Authorization', bearer(actor.token))
      .expect(401);

    await request(app)
      .patch('/api/users/avatars')
      .set('Authorization', bearer(actor.token))
      .attach('avatar', PNG_IMAGE, 'avatar.png')
      .expect(401);
  });
});

describe('PATCH /api/users/avatars', () => {
  it('updates only the caller avatar and supports replacing it', async () => {
    const actor = await registerUser(app, 'avatar-owner');
    const other = await registerUser(app, 'avatar-other');

    const upload = (): request.Test =>
      request(app)
        .patch('/api/users/avatars')
        .set('Authorization', bearer(actor.token))
        .field('userId', other.user.id)
        .attach('avatar', PNG_IMAGE, 'avatar.png');

    const first = await upload().expect(200);
    const second = await upload().expect(200);

    expect(second.body.avatar).not.toBe(first.body.avatar);

    expect(Object.keys(second.body)).toEqual(['avatar']);

    const stored = await prismaClient.user.findUniqueOrThrow({ where: { id: actor.user.id } });

    expect(stored.avatar).toBe(second.body.avatar);

    const untouched = await prismaClient.user.findUniqueOrThrow({ where: { id: other.user.id } });

    expect(untouched.avatar).toBeNull();

    const current = await request(app)
      .get('/api/users/current')
      .set('Authorization', bearer(actor.token))
      .expect(200);

    expect(current.body.avatar).toBe(second.body.avatar);

    expect(storage.deletedPublicIds.some((id) => first.body.avatar.includes(id))).toBe(true);
  });

  it('rejects missing, unexpected, duplicate, mismatched and oversized files before upload', async () => {
    const actor = await registerUser(app, 'avatar-invalid');
    const before = storage.uploads.length;

    const upload = (): request.Test =>
      request(app).patch('/api/users/avatars').set('Authorization', bearer(actor.token));

    await upload().expect(400);

    await upload().attach('thumb', PNG_IMAGE, 'avatar.png').expect(400);

    await upload()
      .attach('avatar', PNG_IMAGE, 'one.png')
      .attach('avatar', PNG_IMAGE, 'two.png')
      .expect(400);

    await upload()
      .attach('avatar', TEXT_FILE, { filename: 'avatar.png', contentType: 'image/png' })
      .expect(400);

    await upload().attach('avatar', TEXT_FILE, 'avatar.txt').expect(400);

    await upload()
      .attach('avatar', oversizedPng(MAX_IMAGE_SIZE_BYTES + 1), 'large.png')
      .expect(400);

    expect(storage.uploads.length).toBe(before);
  });

  it('documents the three endpoints and multipart avatar field', async () => {
    const response = await request(app).get('/api/docs.json').expect(200);
    const paths = response.body.paths;
    for (const [path, method] of [
      ['/users/current', 'get'],
      ['/users/{id}', 'get'],
      ['/users/avatars', 'patch'],
    ]) {
      expect(paths[path][method].security).toEqual([{ bearerAuth: [] }]);
      expect(paths[path][method].responses['200']).toBeDefined();
      expect(paths[path][method].responses['401']).toBeDefined();
    }

    expect(
      paths['/users/avatars'].patch.requestBody.content['multipart/form-data'].schema.required,
    ).toContain('avatar');
  });
});
