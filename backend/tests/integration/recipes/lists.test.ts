import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  addFavorite,
  bearer,
  buildTestApp,
  CatalogRefs,
  createRecipe,
  disconnectDatabase,
  randomHexId,
  RecipeBody,
  RecipePageBody,
  RegisteredUser,
  registerUser,
  seedRefs,
} from '../support/test-app';

const { app } = buildTestApp();

let refs: CatalogRefs;
let author: RegisteredUser;
let viewer: RegisteredUser;
let authorRecipes: RecipeBody[];
let viewerRecipe: RecipeBody;

beforeAll(async () => {
  refs = await seedRefs(app);
  author = await registerUser(app, 'author');
  viewer = await registerUser(app, 'viewer');
  authorRecipes = [
    await createRecipe(app, author.token, refs),
    await createRecipe(app, author.token, refs),
  ];
  viewerRecipe = await createRecipe(app, viewer.token, refs);
});

afterAll(async () => {
  await disconnectDatabase();
});

function sortedIds(items: { id: string }[]): string[] {
  return items.map((item) => item.id).sort();
}

describe('GET /api/recipes/own', () => {
  it('requires authentication instead of matching /:id', async () => {
    const response = await request(app).get('/api/recipes/own').expect(401);

    expect(response.body.code).toBe('UNAUTHORIZED');
  });

  it("returns only the caller's recipes in the page shape", async () => {
    const response = await request(app)
      .get('/api/recipes/own')
      .set('Authorization', bearer(author.token))
      .expect(200);
    const body: RecipePageBody = response.body;

    expect(body).toMatchObject({ total: 2, page: 1, limit: 12, totalPages: 1 });
    expect(sortedIds(body.items)).toEqual(sortedIds(authorRecipes));
    expect(body.items.every((item) => item.ownerId === author.user.id)).toBe(true);
    expect(body.items.every((item) => item.isFavorite === false)).toBe(true);
    expect(JSON.stringify(body)).not.toMatch(/"(email|token|password|passwordHash)"/);
  });

  it('paginates own recipes', async () => {
    const first = await request(app)
      .get('/api/recipes/own?page=1&limit=1')
      .set('Authorization', bearer(author.token))
      .expect(200);
    const second = await request(app)
      .get('/api/recipes/own?page=2&limit=1')
      .set('Authorization', bearer(author.token))
      .expect(200);

    expect(first.body).toMatchObject({ total: 2, page: 1, limit: 1, totalPages: 2 });
    expect(second.body).toMatchObject({ total: 2, page: 2, limit: 1, totalPages: 2 });
    expect(sortedIds([...first.body.items, ...second.body.items])).toEqual(
      sortedIds(authorRecipes),
    );
  });

  it('returns an empty page for a user without recipes', async () => {
    const newcomer = await registerUser(app, 'newcomer');

    const response = await request(app)
      .get('/api/recipes/own')
      .set('Authorization', bearer(newcomer.token))
      .expect(200);

    expect(response.body).toEqual({ items: [], total: 0, page: 1, limit: 12, totalPages: 0 });
  });

  it.each(['page=0', 'page=1000', 'limit=0', 'limit=101', 'limit=many'])(
    'rejects invalid pagination %s',
    async (query) => {
      await request(app)
        .get(`/api/recipes/own?${query}`)
        .set('Authorization', bearer(author.token))
        .expect(400);
    },
  );
});

describe('GET /api/recipes/users/:userId', () => {
  it('requires authentication', async () => {
    const response = await request(app).get(`/api/recipes/users/${author.user.id}`).expect(401);

    expect(response.body.code).toBe('UNAUTHORIZED');
  });

  it("returns another user's recipes with the viewer's favorite flag", async () => {
    await addFavorite(app, viewer.token, authorRecipes[0].id);

    const response = await request(app)
      .get(`/api/recipes/users/${author.user.id}`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);
    const body: RecipePageBody = response.body;

    expect(body).toMatchObject({ total: 2, page: 1, limit: 12, totalPages: 1 });
    expect(sortedIds(body.items)).toEqual(sortedIds(authorRecipes));
    expect(body.items.some((item) => item.id === viewerRecipe.id)).toBe(false);
    const flags = Object.fromEntries(body.items.map((item) => [item.id, item.isFavorite]));
    expect(flags).toEqual({ [authorRecipes[0].id]: true, [authorRecipes[1].id]: false });
  });

  it('paginates user recipes', async () => {
    const response = await request(app)
      .get(`/api/recipes/users/${author.user.id}?limit=1&page=2`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);

    expect(response.body).toMatchObject({ total: 2, page: 2, limit: 1, totalPages: 2 });
    expect(response.body.items).toHaveLength(1);
  });

  it('returns 404 for an unknown user', async () => {
    const response = await request(app)
      .get(`/api/recipes/users/${randomHexId()}`)
      .set('Authorization', bearer(viewer.token))
      .expect(404);

    expect(response.body.code).toBe('NOT_FOUND');
  });

  it('returns 400 for a malformed user id', async () => {
    await request(app)
      .get('/api/recipes/users/not-a-user')
      .set('Authorization', bearer(viewer.token))
      .expect(400);
  });

  it('rejects invalid pagination', async () => {
    await request(app)
      .get(`/api/recipes/users/${author.user.id}?limit=101`)
      .set('Authorization', bearer(viewer.token))
      .expect(400);
  });
});
