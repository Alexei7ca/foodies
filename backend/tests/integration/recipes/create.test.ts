import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import { PrismaRecipeRepository } from '../../../src/infrastructure/database/prisma-recipe.repository';
import {
  buildTestApp,
  CatalogRefs,
  disconnectDatabase,
  postRecipe,
  RECIPE_FOLDER,
  randomHexId,
  recipeFields,
  RegisteredUser,
  registerUser,
  seedRefs,
} from '../support/test-app';

const { app, storage } = buildTestApp();

let refs: CatalogRefs;
let author: RegisteredUser;

beforeAll(async () => {
  refs = await seedRefs(app);
  author = await registerUser(app, 'creator');
});

beforeEach(() => {
  storage.failUploads = false;
});

afterAll(async () => {
  await disconnectDatabase();
});

describe('POST /api/recipes', () => {
  it('rejects requests without a token', async () => {
    const response = await request(app).post('/api/recipes').field(recipeFields(refs)).expect(401);

    expect(response.body.code).toBe('UNAUTHORIZED');
  });

  it('creates a recipe owned by the caller with an uploaded thumb', async () => {
    const fields = recipeFields(refs);

    const response = await postRecipe(app, author.token, fields).expect(201);
    const recipe = response.body;

    expect(recipe).toMatchObject({
      title: fields.title,
      description: fields.description,
      instructions: fields.instructions,
      categoryId: refs.categoryId,
      areaId: refs.areaId,
      time: 45,
      ownerId: author.user.id,
      owner: { id: author.user.id, name: author.user.name },
      preview: null,
      isFavorite: false,
    });
    expect(recipe.id).toMatch(/^[a-f0-9]{24}$/);
    expect(recipe.thumb).toContain(`${RECIPE_FOLDER}/${recipe.id}`);
    expect(recipe.categoryName).toEqual(expect.any(String));
    expect(recipe.areaName).toEqual(expect.any(String));
    expect(recipe.ingredients).toHaveLength(refs.ingredientIds.length);
    expect(recipe.ingredients[0]).toMatchObject({
      ingredientId: refs.ingredientIds[0],
      name: expect.any(String),
      measure: '100 g',
    });
    expect(recipe.owner).not.toHaveProperty('email');
    expect(JSON.stringify(recipe)).not.toMatch(/"(email|token|password|passwordHash)"/);

    const upload = storage.uploads.at(-1);
    expect(upload?.folder).toBe(RECIPE_FOLDER);
    expect(upload?.fileName).toBe(recipe.id);

    const row = await prismaClient.recipe.findUnique({ where: { id: recipe.id } });
    expect(row?.ownerId).toBe(author.user.id);
    expect(row?.preview).toBeNull();
    await expect(
      prismaClient.recipeIngredient.count({ where: { recipeId: recipe.id } }),
    ).resolves.toBe(refs.ingredientIds.length);
  });

  it('makes the new recipe publicly readable', async () => {
    const created = await postRecipe(app, author.token, recipeFields(refs)).expect(201);

    const response = await request(app).get(`/api/recipes/${created.body.id}`).expect(200);

    expect(response.body.id).toBe(created.body.id);
    expect(response.body.ingredients).toHaveLength(refs.ingredientIds.length);
  });

  it('ignores a client supplied ownerId', async () => {
    const other = await registerUser(app, 'impersonated');

    const response = await postRecipe(app, author.token, {
      ...recipeFields(refs),
      ownerId: other.user.id,
    }).expect(201);

    expect(response.body.ownerId).toBe(author.user.id);
    await expect(prismaClient.recipe.count({ where: { ownerId: other.user.id } })).resolves.toBe(0);
  });

  it.each([
    ['categoryId', { categoryId: randomHexId() }],
    ['areaId', { areaId: randomHexId() }],
    [
      'ingredientId',
      { ingredients: JSON.stringify([{ ingredientId: randomHexId(), measure: '1 cup' }]) },
    ],
  ])('rejects an unknown %s before uploading', async (_label, overrides) => {
    const uploadsBefore = storage.uploads.length;
    const fields = recipeFields(refs, overrides);

    await postRecipe(app, author.token, fields).expect(400);

    expect(storage.uploads).toHaveLength(uploadsBefore);
    await expect(prismaClient.recipe.count({ where: { title: fields.title } })).resolves.toBe(0);
  });

  it('fails without persisting a recipe when the upload fails', async () => {
    storage.failUploads = true;
    const fields = recipeFields(refs);

    const response = await postRecipe(app, author.token, fields);

    expect(response.status).toBeGreaterThanOrEqual(500);
    await expect(prismaClient.recipe.count({ where: { title: fields.title } })).resolves.toBe(0);
  });
});

describe('PrismaRecipeRepository.create', () => {
  it('rolls back the recipe when an ingredient reference is invalid', async () => {
    const repository = new PrismaRecipeRepository(prismaClient);
    const id = randomHexId();

    await expect(
      repository.create({
        id,
        title: 'Atomic rollback dish',
        categoryId: refs.categoryId,
        areaId: refs.areaId,
        instructions: 'Never persisted',
        description: 'Never persisted',
        thumb: `https://res.cloudinary.com/fake-cloud/image/upload/v1/${RECIPE_FOLDER}/${id}.png`,
        time: 10,
        ownerId: author.user.id,
        ingredients: [{ ingredientId: randomHexId(), measure: '1 pinch' }],
      }),
    ).rejects.toThrow();

    await expect(prismaClient.recipe.findUnique({ where: { id } })).resolves.toBeNull();
    await expect(prismaClient.recipeIngredient.count({ where: { recipeId: id } })).resolves.toBe(0);
  });
});
