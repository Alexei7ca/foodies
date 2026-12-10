import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import {
  bearer,
  buildTestApp,
  CatalogRefs,
  createRecipe,
  disconnectDatabase,
  randomHexId,
  RegisteredUser,
  registerUser,
  seedRefs,
} from '../support/test-app';

const CONCURRENT_REQUESTS = 8;

interface FollowRecipePreviewBody {
  id: string;
  title: string;
  thumb: string | null;
  preview: string | null;
  time: number | null;
  createdAt: string;
}

interface FollowItemBody {
  id: string;
  name: string;
  avatar: string | null;
  recipesCount: number;
  latestRecipes: FollowRecipePreviewBody[];
  isFollowing: boolean;
}

interface FollowPageBody {
  items: FollowItemBody[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface FollowStatusBody {
  userId: string;
  isFollowing: boolean;
}

const { app } = buildTestApp();

let refs: CatalogRefs;

beforeAll(async () => {
  refs = await seedRefs(app);
});

afterAll(async () => {
  await disconnectDatabase();
});

function follow(token: string, userId: string): request.Test {
  return request(app).post(`/api/users/${userId}/follow`).set('Authorization', bearer(token));
}

function unfollow(token: string, userId: string): request.Test {
  return request(app).delete(`/api/users/${userId}/follow`).set('Authorization', bearer(token));
}

async function makeUser(label: string): Promise<RegisteredUser> {
  return registerUser(app, label);
}

describe('follow endpoints authentication', () => {
  it.each([
    ['get', '/api/users/USER/followers'],
    ['get', '/api/users/following'],
    ['post', '/api/users/USER/follow'],
    ['delete', '/api/users/USER/follow'],
  ] as const)('requires a token for %s %s', async (method, path) => {
    const response = await request(app)[method](
      path.replace('USER', 'aaaaaaaaaaaaaaaaaaaaaaaa'),
    ).expect(401);

    expect(response.body.code).toBe('UNAUTHORIZED');
  });
});

describe('POST /api/users/:id/follow', () => {
  it('returns 201 the first time and 200 afterwards with a single row', async () => {
    const actor = await makeUser('follow-actor');
    const target = await makeUser('follow-target');

    const first = await follow(actor.token, target.user.id).expect(201);
    const second = await follow(actor.token, target.user.id).expect(200);

    const firstBody: FollowStatusBody = first.body;
    const secondBody: FollowStatusBody = second.body;

    expect(firstBody).toEqual({ userId: target.user.id, isFollowing: true });
    expect(secondBody).toEqual({ userId: target.user.id, isFollowing: true });
    await expect(
      prismaClient.userFollower.count({
        where: { followerId: actor.user.id, followingId: target.user.id },
      }),
    ).resolves.toBe(1);
  });

  it('creates exactly one row under concurrent requests', async () => {
    const actor = await makeUser('follow-racer');
    const target = await makeUser('follow-race-target');

    const responses = await Promise.all(
      Array.from({ length: CONCURRENT_REQUESTS }, () => follow(actor.token, target.user.id)),
    );

    const statuses = responses.map((response) => response.status).sort();
    expect(statuses).toEqual([201, ...Array<number>(CONCURRENT_REQUESTS - 1).fill(200)].sort());
    await expect(
      prismaClient.userFollower.count({
        where: { followerId: actor.user.id, followingId: target.user.id },
      }),
    ).resolves.toBe(1);
  });

  it('rejects following yourself with 400', async () => {
    const actor = await makeUser('follow-self');

    const response = await follow(actor.token, actor.user.id).expect(400);

    expect(response.body.code).toBe('BAD_REQUEST');
    expect(response.body.message).toBe('You cannot follow yourself');
  });

  it('returns 404 for an unknown user', async () => {
    const actor = await makeUser('follow-ghost');

    const response = await follow(actor.token, randomHexId()).expect(404);

    expect(response.body.code).toBe('NOT_FOUND');
    expect(response.body.message).toBe('User not found');
  });

  it('returns 400 for a malformed user id', async () => {
    const actor = await makeUser('follow-bad-id');

    await request(app)
      .post('/api/users/bad-id/follow')
      .set('Authorization', bearer(actor.token))
      .expect(400);
  });
});

describe('DELETE /api/users/:id/follow', () => {
  it('removes an existing follow relationship', async () => {
    const actor = await makeUser('unfollow-actor');
    const target = await makeUser('unfollow-target');
    await follow(actor.token, target.user.id).expect(201);

    await unfollow(actor.token, target.user.id).expect(204);

    await expect(
      prismaClient.userFollower.count({
        where: { followerId: actor.user.id, followingId: target.user.id },
      }),
    ).resolves.toBe(0);
  });

  it('is idempotent when the relationship does not exist', async () => {
    const actor = await makeUser('unfollow-twice');
    const target = await makeUser('unfollow-twice-target');

    await unfollow(actor.token, target.user.id).expect(204);
    await unfollow(actor.token, target.user.id).expect(204);
  });

  it('rejects unfollowing yourself with 400', async () => {
    const actor = await makeUser('unfollow-self');

    const response = await unfollow(actor.token, actor.user.id).expect(400);

    expect(response.body.message).toBe('You cannot unfollow yourself');
  });

  it('returns 404 for an unknown user', async () => {
    const actor = await makeUser('unfollow-ghost');

    const response = await unfollow(actor.token, randomHexId()).expect(404);

    expect(response.body.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/users/:id/followers', () => {
  it('lists followers with viewer-aware isFollowing', async () => {
    const author = await makeUser('followers-author');
    const viewer = await makeUser('followers-viewer');
    const firstFollower = await makeUser('followers-first');
    const secondFollower = await makeUser('followers-second');

    await follow(firstFollower.token, author.user.id).expect(201);
    await follow(secondFollower.token, author.user.id).expect(201);
    await follow(viewer.token, secondFollower.user.id).expect(201);

    const response = await request(app)
      .get(`/api/users/${author.user.id}/followers`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);
    const body: FollowPageBody = response.body;

    expect(body).toMatchObject({ total: 2, page: 1, limit: 12, totalPages: 1 });
    expect(body.items.map((item) => item.id)).toEqual([
      secondFollower.user.id,
      firstFollower.user.id,
    ]);
    expect(body.items.map((item) => item.isFollowing)).toEqual([true, false]);
  });

  it('returns recipe count and up to 3 latest recipes per follower', async () => {
    const author = await makeUser('recipes-author');
    const viewer = await makeUser('recipes-viewer');
    const created = [];

    for (let index = 0; index < 4; index += 1) {
      created.push(await createRecipe(app, author.token, refs));
    }

    await follow(author.token, viewer.user.id).expect(201);

    const response = await request(app)
      .get(`/api/users/${viewer.user.id}/followers`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);
    const body: FollowPageBody = response.body;
    const item = body.items.find((entry) => entry.id === author.user.id);

    expect(item).toBeDefined();
    expect(item?.recipesCount).toBe(4);
    expect(item?.latestRecipes).toHaveLength(3);
    expect(item?.latestRecipes.map((recipe) => recipe.id)).toEqual(
      created
        .slice(-3)
        .reverse()
        .map((recipe) => recipe.id),
    );
  });

  it('paginates followers', async () => {
    const author = await makeUser('followers-page-author');
    const viewer = await makeUser('followers-page-viewer');

    for (let index = 0; index < 3; index += 1) {
      const follower = await makeUser(`followers-page-${index}`);
      await follow(follower.token, author.user.id).expect(201);
    }

    const response = await request(app)
      .get(`/api/users/${author.user.id}/followers?page=2&limit=2`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);

    expect(response.body).toMatchObject({ total: 3, page: 2, limit: 2, totalPages: 2 });
    expect(response.body.items).toHaveLength(1);
  });

  it('returns 404 for an unknown user', async () => {
    const viewer = await makeUser('followers-ghost-viewer');

    const response = await request(app)
      .get(`/api/users/${randomHexId()}/followers`)
      .set('Authorization', bearer(viewer.token))
      .expect(404);

    expect(response.body.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/users/following', () => {
  it('lists only the caller following list, newest follow first', async () => {
    const viewer = await makeUser('following-viewer');
    const first = await makeUser('following-first');
    const second = await makeUser('following-second');
    const stranger = await makeUser('following-stranger');

    await follow(viewer.token, first.user.id).expect(201);
    await follow(viewer.token, second.user.id).expect(201);
    await follow(stranger.token, viewer.user.id).expect(201);

    const response = await request(app)
      .get('/api/users/following')
      .set('Authorization', bearer(viewer.token))
      .expect(200);
    const body: FollowPageBody = response.body;

    expect(body).toMatchObject({ total: 2, page: 1, limit: 12, totalPages: 1 });
    expect(body.items.map((item) => item.id)).toEqual([second.user.id, first.user.id]);
    expect(body.items.every((item) => item.isFollowing)).toBe(true);
  });

  it('returns recipe count and latest previews for followed users', async () => {
    const viewer = await makeUser('following-recipes-viewer');
    const author = await makeUser('following-recipes-author');
    const created = [];

    for (let index = 0; index < 4; index += 1) {
      created.push(await createRecipe(app, author.token, refs));
    }

    await follow(viewer.token, author.user.id).expect(201);

    const response = await request(app)
      .get('/api/users/following')
      .set('Authorization', bearer(viewer.token))
      .expect(200);
    const item: FollowItemBody | undefined = response.body.items.find(
      (entry: FollowItemBody) => entry.id === author.user.id,
    );

    expect(item?.recipesCount).toBe(4);
    expect(item?.latestRecipes.map((recipe) => recipe.id)).toEqual(
      created
        .slice(-3)
        .reverse()
        .map((recipe) => recipe.id),
    );
  });

  it('paginates the following list', async () => {
    const viewer = await makeUser('following-page-viewer');

    for (let index = 0; index < 3; index += 1) {
      const target = await makeUser(`following-page-${index}`);
      await follow(viewer.token, target.user.id).expect(201);
    }

    const response = await request(app)
      .get('/api/users/following?page=1&limit=2')
      .set('Authorization', bearer(viewer.token))
      .expect(200);

    expect(response.body).toMatchObject({ total: 3, page: 1, limit: 2, totalPages: 2 });
    expect(response.body.items).toHaveLength(2);
  });

  it('rejects invalid pagination', async () => {
    const viewer = await makeUser('following-bad-page');

    await request(app)
      .get('/api/users/following?page=0')
      .set('Authorization', bearer(viewer.token))
      .expect(400);
  });
});
