import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NotFoundError } from '../../../src/domain/errors/app-error';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import { PrismaFavoriteRepository } from '../../../src/infrastructure/database/prisma-favorite.repository';
import {
  addFavorite,
  bearer,
  buildTestApp,
  CatalogRefs,
  createRecipe,
  disconnectDatabase,
  randomHexId,
  RecipePageBody,
  RegisteredUser,
  registerUser,
  seedRefs,
} from '../support/test-app';

const CONCURRENT_REQUESTS = 8;

const { app } = buildTestApp();

let refs: CatalogRefs;
let author: RegisteredUser;

beforeAll(async () => {
  refs = await seedRefs(app);
  author = await registerUser(app, 'favorite-author');
});

afterAll(async () => {
  await disconnectDatabase();
});

describe('favorites authentication', () => {
  it.each([
    ['post', '/api/recipes/RECIPE/favorites'],
    ['delete', '/api/recipes/RECIPE/favorites'],
    ['get', '/api/recipes/favorites'],
  ] as const)('requires a token for %s %s', async (method, path) => {
    const recipe = await createRecipe(app, author.token, refs);

    const response = await request(app)[method](path.replace('RECIPE', recipe.id)).expect(401);

    expect(response.body.code).toBe('UNAUTHORIZED');
  });
});

describe('POST /api/recipes/:id/favorites', () => {
  it('returns 201 the first time and 200 afterwards with a single row', async () => {
    const fan = await registerUser(app, 'fan');
    const recipe = await createRecipe(app, author.token, refs);

    const first = await request(app)
      .post(`/api/recipes/${recipe.id}/favorites`)
      .set('Authorization', bearer(fan.token))
      .expect(201);
    const second = await request(app)
      .post(`/api/recipes/${recipe.id}/favorites`)
      .set('Authorization', bearer(fan.token))
      .expect(200);

    expect(first.body).toEqual({ recipeId: recipe.id, isFavorite: true });
    expect(second.body).toEqual({ recipeId: recipe.id, isFavorite: true });
    await expect(
      prismaClient.userFavorite.count({ where: { recipeId: recipe.id, userId: fan.user.id } }),
    ).resolves.toBe(1);
  });

  it('creates exactly one favorite under concurrent requests', async () => {
    const fan = await registerUser(app, 'racer');
    const recipe = await createRecipe(app, author.token, refs);

    const responses = await Promise.all(
      Array.from({ length: CONCURRENT_REQUESTS }, () =>
        request(app)
          .post(`/api/recipes/${recipe.id}/favorites`)
          .set('Authorization', bearer(fan.token)),
      ),
    );

    const statuses = responses.map((response) => response.status).sort();
    expect(statuses).toEqual([201, ...Array<number>(CONCURRENT_REQUESTS - 1).fill(200)].sort());
    await expect(prismaClient.userFavorite.count({ where: { recipeId: recipe.id } })).resolves.toBe(
      1,
    );
  });

  it('returns 404 for an unknown recipe', async () => {
    const response = await request(app)
      .post(`/api/recipes/${randomHexId()}/favorites`)
      .set('Authorization', bearer(author.token))
      .expect(404);

    expect(response.body.code).toBe('NOT_FOUND');
  });

  it('returns 400 for a malformed recipe id', async () => {
    await request(app)
      .post('/api/recipes/bad-id/favorites')
      .set('Authorization', bearer(author.token))
      .expect(400);
  });

  it('maps a recipe deleted before the insert to NotFoundError at the repository', async () => {
    const repository = new PrismaFavoriteRepository(prismaClient);

    await expect(repository.add(author.user.id, randomHexId())).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe('DELETE /api/recipes/:id/favorites', () => {
  it('removes an existing favorite', async () => {
    const fan = await registerUser(app, 'unfan');
    const recipe = await createRecipe(app, author.token, refs);
    await addFavorite(app, fan.token, recipe.id);

    await request(app)
      .delete(`/api/recipes/${recipe.id}/favorites`)
      .set('Authorization', bearer(fan.token))
      .expect(204);

    await expect(
      prismaClient.userFavorite.count({ where: { recipeId: recipe.id, userId: fan.user.id } }),
    ).resolves.toBe(0);
  });

  it('is idempotent when the recipe is not a favorite', async () => {
    const recipe = await createRecipe(app, author.token, refs);

    await request(app)
      .delete(`/api/recipes/${recipe.id}/favorites`)
      .set('Authorization', bearer(author.token))
      .expect(204);
  });

  it('returns 404 for an unknown recipe', async () => {
    const response = await request(app)
      .delete(`/api/recipes/${randomHexId()}/favorites`)
      .set('Authorization', bearer(author.token))
      .expect(404);

    expect(response.body.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/recipes/favorites', () => {
  it("lists the caller's favorites newest first", async () => {
    const collector = await registerUser(app, 'collector');
    const other = await registerUser(app, 'other-collector');
    const older = await createRecipe(app, author.token, refs);
    const newer = await createRecipe(app, author.token, refs);
    const ignored = await createRecipe(app, author.token, refs);
    await addFavorite(app, collector.token, older.id);
    await addFavorite(app, collector.token, newer.id);
    await addFavorite(app, other.token, ignored.id);

    const response = await request(app)
      .get('/api/recipes/favorites')
      .set('Authorization', bearer(collector.token))
      .expect(200);
    const body: RecipePageBody = response.body;

    expect(body).toMatchObject({ total: 2, page: 1, limit: 12, totalPages: 1 });
    expect(body.items.map((item) => item.id)).toEqual([newer.id, older.id]);
    expect(body.items.every((item) => item.isFavorite === true)).toBe(true);
  });

  it('includes seeded recipes and paginates', async () => {
    const collector = await registerUser(app, 'seed-collector');
    const seeded = await prismaClient.recipe.findMany({
      where: { owner: { passwordHash: null } },
      orderBy: { id: 'asc' },
      take: 2,
    });
    for (const recipe of seeded) {
      await addFavorite(app, collector.token, recipe.id);
    }

    const response = await request(app)
      .get('/api/recipes/favorites?page=2&limit=1')
      .set('Authorization', bearer(collector.token))
      .expect(200);

    expect(response.body).toMatchObject({ total: 2, page: 2, limit: 1, totalPages: 2 });
    expect(response.body.items.map((item: { id: string }) => item.id)).toEqual([seeded[0].id]);
  });

  it('rejects invalid pagination', async () => {
    await request(app)
      .get('/api/recipes/favorites?page=0')
      .set('Authorization', bearer(author.token))
      .expect(400);
  });
});
