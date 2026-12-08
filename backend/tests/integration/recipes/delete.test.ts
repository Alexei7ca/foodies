import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import {
  addFavorite,
  bearer,
  buildTestApp,
  CatalogRefs,
  createRecipe,
  disconnectDatabase,
  RECIPE_FOLDER,
  randomHexId,
  RegisteredUser,
  registerUser,
  seedRefs,
} from '../support/test-app';

const { app, storage } = buildTestApp();

let refs: CatalogRefs;
let owner: RegisteredUser;
let stranger: RegisteredUser;

beforeAll(async () => {
  refs = await seedRefs(app);
  owner = await registerUser(app, 'deleter');
  stranger = await registerUser(app, 'stranger');
});

beforeEach(() => {
  storage.failDeletes = false;
});

afterAll(async () => {
  await disconnectDatabase();
});

describe('DELETE /api/recipes/:id', () => {
  it('rejects requests without a token', async () => {
    const recipe = await createRecipe(app, owner.token, refs);

    const response = await request(app).delete(`/api/recipes/${recipe.id}`).expect(401);

    expect(response.body.code).toBe('UNAUTHORIZED');
    await expect(prismaClient.recipe.count({ where: { id: recipe.id } })).resolves.toBe(1);
  });

  it('deletes an own recipe with its ingredients, favorites and image', async () => {
    const recipe = await createRecipe(app, owner.token, refs);
    await addFavorite(app, stranger.token, recipe.id);
    await addFavorite(app, owner.token, recipe.id);

    await request(app)
      .delete(`/api/recipes/${recipe.id}`)
      .set('Authorization', bearer(owner.token))
      .expect(204);

    await expect(prismaClient.recipe.findUnique({ where: { id: recipe.id } })).resolves.toBeNull();
    await expect(
      prismaClient.recipeIngredient.count({ where: { recipeId: recipe.id } }),
    ).resolves.toBe(0);
    await expect(prismaClient.userFavorite.count({ where: { recipeId: recipe.id } })).resolves.toBe(
      0,
    );
    expect(storage.deletedPublicIds).toContain(`${RECIPE_FOLDER}/${recipe.id}`);
    await request(app).get(`/api/recipes/${recipe.id}`).expect(404);
  });

  it('still deletes the recipe when the image cleanup fails', async () => {
    const recipe = await createRecipe(app, owner.token, refs);
    storage.failDeletes = true;

    await request(app)
      .delete(`/api/recipes/${recipe.id}`)
      .set('Authorization', bearer(owner.token))
      .expect(204);

    await expect(prismaClient.recipe.findUnique({ where: { id: recipe.id } })).resolves.toBeNull();
  });

  it("forbids deleting another user's recipe", async () => {
    const recipe = await createRecipe(app, owner.token, refs);
    const deletedBefore = storage.deletedPublicIds.length;

    const response = await request(app)
      .delete(`/api/recipes/${recipe.id}`)
      .set('Authorization', bearer(stranger.token))
      .expect(403);

    expect(response.body).toMatchObject({ status: 'error', code: 'FORBIDDEN' });
    await expect(prismaClient.recipe.count({ where: { id: recipe.id } })).resolves.toBe(1);
    expect(storage.deletedPublicIds).toHaveLength(deletedBefore);
  });

  it('returns 404 for an unknown recipe', async () => {
    const response = await request(app)
      .delete(`/api/recipes/${randomHexId()}`)
      .set('Authorization', bearer(stranger.token))
      .expect(404);

    expect(response.body).toMatchObject({ status: 'error', code: 'NOT_FOUND' });
  });

  it('returns 400 for a malformed id', async () => {
    const response = await request(app)
      .delete('/api/recipes/not-a-recipe-id')
      .set('Authorization', bearer(owner.token))
      .expect(400);

    expect(response.body.status).toBe('error');
  });
});
