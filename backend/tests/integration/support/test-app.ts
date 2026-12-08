import { randomBytes, randomUUID } from 'node:crypto';
import { Application } from 'express';
import request from 'supertest';
import { createApp } from '../../../src/app';
import { createContainer } from '../../../src/config/container';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import { FakeStorageService } from '../../support/fake-storage.service';
import { PNG_IMAGE } from '../../support/image-fixtures';

export const TEST_PASSWORD = 'Passw0rd!';
export const RECIPE_FOLDER = 'foodies/recipes';
const HEX_ID_BYTES = 12;
const REFERENCE_INGREDIENT_COUNT = 3;

export interface TestApp {
  app: Application;
  storage: FakeStorageService;
}

export interface TestUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface RegisteredUser {
  token: string;
  user: TestUser;
}

export interface CatalogRefs {
  categoryId: string;
  areaId: string;
  ingredientIds: string[];
}

export type RecipeFields = {
  title: string;
  description: string;
  instructions: string;
  categoryId: string;
  areaId: string;
  time: string;
  ingredients: string;
};

export interface UploadFile {
  buffer: Buffer;
  filename: string;
  contentType: string;
}

export interface RecipeIngredientBody {
  ingredientId: string;
  name: string;
  img: string | null;
  measure: string;
}

export interface RecipeBody {
  id: string;
  title: string;
  categoryId: string;
  areaId: string;
  instructions: string;
  description: string;
  thumb: string | null;
  preview: string | null;
  time: number | null;
  ownerId: string;
  owner: { id: string; name: string; avatar: string | null };
  isFavorite: boolean;
  favoritesCount?: number;
  ingredients?: RecipeIngredientBody[];
  createdAt: string;
  updatedAt: string;
}

export interface RecipePageBody {
  items: RecipeBody[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface NamedItem {
  id: string;
}

export const PNG_UPLOAD: UploadFile = {
  buffer: PNG_IMAGE,
  filename: 'dish.png',
  contentType: 'image/png',
};

export function buildTestApp(): TestApp {
  const storage = new FakeStorageService();
  const app = createApp(createContainer({ storageService: storage }));

  return { app, storage };
}

export function randomHexId(): string {
  return randomBytes(HEX_ID_BYTES).toString('hex');
}

export function bearer(token: string): string {
  return `Bearer ${token}`;
}

export async function registerUser(app: Application, label: string): Promise<RegisteredUser> {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: `${label} user`,
      email: `${label}-${randomUUID()}@example.test`,
      password: TEST_PASSWORD,
    })
    .expect(201);

  return { token: response.body.token, user: response.body.user };
}

async function firstIds(app: Application, path: string, count: number): Promise<string[]> {
  const response = await request(app).get(path).expect(200);
  const items: NamedItem[] = response.body.items;

  return items.slice(0, count).map((item) => item.id);
}

export async function seedRefs(app: Application): Promise<CatalogRefs> {
  const [categoryIds, areaIds, ingredientIds] = await Promise.all([
    firstIds(app, '/api/categories', 1),
    firstIds(app, '/api/areas', 1),
    firstIds(app, '/api/ingredients', REFERENCE_INGREDIENT_COUNT),
  ]);

  return { categoryId: categoryIds[0], areaId: areaIds[0], ingredientIds };
}

export function recipeFields(
  refs: CatalogRefs,
  overrides: Partial<RecipeFields> = {},
): RecipeFields {
  return {
    title: `Integration dish ${randomUUID()}`,
    description: 'A short description of an integration test dish',
    instructions: 'Mix everything together and bake for twenty minutes.',
    categoryId: refs.categoryId,
    areaId: refs.areaId,
    time: '45',
    ingredients: JSON.stringify(
      refs.ingredientIds.map((ingredientId, index) => ({
        ingredientId,
        measure: `${(index + 1) * 100} g`,
      })),
    ),
    ...overrides,
  };
}

export function postRecipe(
  app: Application,
  token: string,
  fields: Partial<Record<string, string>>,
  files: UploadFile[] = [PNG_UPLOAD],
): request.Test {
  const pending = request(app).post('/api/recipes').set('Authorization', bearer(token));

  for (const [name, value] of Object.entries(fields)) {
    if (value !== undefined) {
      pending.field(name, value);
    }
  }

  for (const file of files) {
    pending.attach('thumb', file.buffer, {
      filename: file.filename,
      contentType: file.contentType,
    });
  }

  return pending;
}

export async function createRecipe(
  app: Application,
  token: string,
  refs: CatalogRefs,
  overrides: Partial<RecipeFields> = {},
): Promise<RecipeBody> {
  const response = await postRecipe(app, token, recipeFields(refs, overrides)).expect(201);

  return response.body;
}

export async function addFavorite(
  app: Application,
  token: string,
  recipeId: string,
): Promise<void> {
  await request(app)
    .post(`/api/recipes/${recipeId}/favorites`)
    .set('Authorization', bearer(token))
    .expect(201);
}

export async function disconnectDatabase(): Promise<void> {
  await prismaClient.$disconnect();
}
