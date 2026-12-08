import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  addFavorite,
  bearer,
  buildTestApp,
  CatalogRefs,
  createRecipe,
  disconnectDatabase,
  RecipeBody,
  RegisteredUser,
  registerUser,
  seedRefs,
} from '../support/test-app';

const PAGE_LIMIT = 100;
const EXTRA_FANS = 2;

const { app } = buildTestApp();

let refs: CatalogRefs;
let viewer: RegisteredUser;
let bystander: RegisteredUser;
let recipe: RecipeBody;

const guestHeaders: [string, () => Record<string, string>][] = [
  ['no header', () => ({})],
  ['a garbage bearer token', () => ({ Authorization: 'Bearer not-a-real-token' })],
  ['a non bearer scheme', () => ({ Authorization: `Basic ${viewer.token}` })],
];

beforeAll(async () => {
  refs = await seedRefs(app);
  const author = await registerUser(app, 'public-author');
  viewer = await registerUser(app, 'public-viewer');
  bystander = await registerUser(app, 'public-bystander');
  recipe = await createRecipe(app, author.token, refs);
  await addFavorite(app, viewer.token, recipe.id);
  for (let index = 0; index < EXTRA_FANS; index += 1) {
    const fan = await registerUser(app, `public-fan-${index}`);
    await addFavorite(app, fan.token, recipe.id);
  }
});

afterAll(async () => {
  await disconnectDatabase();
});

function findRecipe(items: RecipeBody[]): RecipeBody | undefined {
  return items.find((item) => item.id === recipe.id);
}

describe('GET /api/recipes/:id', () => {
  it.each(guestHeaders)('treats %s as a guest', async (_label, headers) => {
    const response = await request(app).get(`/api/recipes/${recipe.id}`).set(headers()).expect(200);

    expect(response.body.isFavorite).toBe(false);
  });

  it('marks the favorite for the viewer only', async () => {
    const own = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);
    const other = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('Authorization', bearer(bystander.token))
      .expect(200);

    expect(own.body.isFavorite).toBe(true);
    expect(other.body.isFavorite).toBe(false);
    expect(JSON.stringify(own.body)).not.toMatch(/"(email|token|password|passwordHash)"/);
  });
});

describe('GET /api/recipes', () => {
  it.each(guestHeaders)('treats %s as a guest', async (_label, headers) => {
    const response = await request(app)
      .get(`/api/recipes?limit=${PAGE_LIMIT}`)
      .set(headers())
      .expect(200);
    const items: RecipeBody[] = response.body.items;

    expect(items.every((item) => item.isFavorite === false)).toBe(true);
    expect(findRecipe(items)).toBeDefined();
  });

  it('marks the favorite for the viewer', async () => {
    const response = await request(app)
      .get(`/api/recipes?limit=${PAGE_LIMIT}`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);
    const items: RecipeBody[] = response.body.items;

    expect(findRecipe(items)?.isFavorite).toBe(true);
    expect(items.every((item) => typeof item.isFavorite === 'boolean')).toBe(true);
    expect(JSON.stringify(response.body)).not.toMatch(/"(email|token|password|passwordHash)"/);
  });
});

describe('GET /api/recipes/popular', () => {
  it('orders by favorites, then newest, then id', async () => {
    const response = await request(app).get(`/api/recipes/popular?limit=${PAGE_LIMIT}`).expect(200);
    const items: RecipeBody[] = response.body.items;

    for (let index = 1; index < items.length; index += 1) {
      const previous = items[index - 1];
      const current = items[index];
      const previousCount = previous.favoritesCount ?? 0;
      const currentCount = current.favoritesCount ?? 0;
      const ordered =
        previousCount > currentCount ||
        (previousCount === currentCount &&
          (previous.createdAt > current.createdAt ||
            (previous.createdAt === current.createdAt && previous.id < current.id)));

      expect(ordered).toBe(true);
    }
  });

  it('reports favorites count and the viewer flag', async () => {
    const guest = await request(app).get(`/api/recipes/popular?limit=${PAGE_LIMIT}`).expect(200);
    const invalid = await request(app)
      .get(`/api/recipes/popular?limit=${PAGE_LIMIT}`)
      .set('Authorization', 'Bearer not-a-real-token')
      .expect(200);
    const own = await request(app)
      .get(`/api/recipes/popular?limit=${PAGE_LIMIT}`)
      .set('Authorization', bearer(viewer.token))
      .expect(200);

    expect(findRecipe(guest.body.items)).toMatchObject({
      favoritesCount: EXTRA_FANS + 1,
      isFavorite: false,
    });
    expect(findRecipe(invalid.body.items)?.isFavorite).toBe(false);
    expect(findRecipe(own.body.items)).toMatchObject({
      favoritesCount: EXTRA_FANS + 1,
      isFavorite: true,
    });
  });
});

describe('static recipe routes', () => {
  it.each(['/api/recipes/own', '/api/recipes/favorites', '/api/recipes/users/abc'])(
    'GET %s requires auth instead of matching /:id',
    async (path) => {
      const response = await request(app).get(path).expect(401);

      expect(response.body.code).toBe('UNAUTHORIZED');
    },
  );

  it('serves /popular publicly instead of matching /:id', async () => {
    const response = await request(app).get('/api/recipes/popular').expect(200);

    expect(Array.isArray(response.body.items)).toBe(true);
  });
});
