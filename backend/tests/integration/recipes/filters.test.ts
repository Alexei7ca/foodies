import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import {
  buildTestApp,
  CatalogRefs,
  createRecipe,
  disconnectDatabase,
  randomHexId,
  RecipeBody,
  RecipePageBody,
  registerUser,
  seedRefs,
} from '../support/test-app';

const WALK_LIMIT = 100;

const { app } = buildTestApp();

let categoryA: string;
let categoryB: string;
let areaX: string;
let areaY: string;
let ingredientOne: string;
let ingredientTwo: string;
let r1: RecipeBody;
let r2: RecipeBody;
let r3: RecipeBody;
let r4: RecipeBody;

interface IdItem {
  id: string;
}

async function listIds(path: string): Promise<string[]> {
  const response = await request(app).get(path).expect(200);
  const items: IdItem[] = response.body.items;

  return items.map((item) => item.id);
}

async function getPage(query: string): Promise<RecipePageBody> {
  const response = await request(app).get(`/api/recipes?${query}`).expect(200);

  return response.body;
}

function ids(items: IdItem[]): string[] {
  return items.map((item) => item.id);
}

async function walkAll(query: string): Promise<{ items: RecipeBody[]; first: RecipePageBody }> {
  const first = await getPage(`${query}&limit=${WALK_LIMIT}&page=1`);
  const items = [...first.items];

  for (let page = 2; page <= first.totalPages; page += 1) {
    const next = await getPage(`${query}&limit=${WALK_LIMIT}&page=${page}`);
    items.push(...next.items);
  }

  return { items, first };
}

async function oracleIds(where: { categoryId?: string; areaId?: string }): Promise<string[]> {
  const rows = await prismaClient.recipe.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    select: { id: true },
  });

  return ids(rows);
}

beforeAll(async () => {
  const [categoryIds, areaIds] = await Promise.all([
    listIds('/api/categories'),
    listIds('/api/areas'),
  ]);
  [categoryA, categoryB] = categoryIds;
  [areaX, areaY] = areaIds;

  ingredientOne = randomHexId();
  ingredientTwo = randomHexId();
  await prismaClient.ingredient.createMany({
    data: [ingredientOne, ingredientTwo].map((id) => ({ id, name: `Filter fixture ${id}` })),
  });
  const control = await prismaClient.ingredient.findFirst({
    where: { recipeIngredients: { some: {} } },
    orderBy: { id: 'asc' },
  });

  expect(categoryA).toBeDefined();
  expect(categoryB).toBeDefined();
  expect(categoryA).not.toBe(categoryB);
  expect(areaX).toBeDefined();
  expect(areaY).toBeDefined();
  expect(areaX).not.toBe(areaY);
  expect(ingredientOne).not.toBe(ingredientTwo);
  await expect(
    prismaClient.recipeIngredient.count({
      where: { ingredientId: { in: [ingredientOne, ingredientTwo] } },
    }),
  ).resolves.toBe(0);
  expect(control).not.toBeNull();
  const controlId = control?.id ?? '';

  const refs: CatalogRefs = await seedRefs(app);
  const { token } = await registerUser(app, 'filters');
  const build = (
    categoryId: string,
    areaId: string,
    ingredientIds: string[],
  ): Promise<RecipeBody> =>
    createRecipe(app, token, refs, {
      categoryId,
      areaId,
      ingredients: JSON.stringify(
        ingredientIds.map((ingredientId) => ({ ingredientId, measure: '10 g' })),
      ),
    });

  r1 = await build(categoryA, areaX, [ingredientOne]);
  r2 = await build(categoryA, areaY, [ingredientOne, ingredientTwo]);
  r3 = await build(categoryB, areaX, [ingredientTwo]);
  r4 = await build(categoryB, areaY, [controlId]);
});

afterAll(async () => {
  const recipeIds = [r1, r2, r3, r4].flatMap((recipe) => (recipe ? [recipe.id] : []));
  const ingredientIds = [ingredientOne, ingredientTwo].filter(Boolean);

  try {
    await prismaClient.recipe.deleteMany({ where: { id: { in: recipeIds } } });
    await prismaClient.ingredient.deleteMany({ where: { id: { in: ingredientIds } } });
  } finally {
    await disconnectDatabase();
  }
});

describe('GET /api/recipes ingredient filters', () => {
  it('matches a single ingredient with default paging', async () => {
    const body = await getPage(`ingredient=${ingredientOne}`);

    expect(ids(body.items)).toEqual([r2.id, r1.id]);
    expect(body).toMatchObject({ total: 2, page: 1, limit: 12, totalPages: 1 });
  });

  it('matches the second ingredient', async () => {
    const body = await getPage(`ingredient=${ingredientTwo}`);

    expect(ids(body.items)).toEqual([r3.id, r2.id]);
    expect(body.total).toBe(2);
  });

  it.each([
    [
      'ingredient one, category A and area X',
      () => `ingredient=${ingredientOne}&category=${categoryA}&area=${areaX}`,
      () => [r1.id],
    ],
    [
      'ingredient two and category B',
      () => `ingredient=${ingredientTwo}&category=${categoryB}`,
      () => [r3.id],
    ],
    ['ingredient one and area Y', () => `ingredient=${ingredientOne}&area=${areaY}`, () => [r2.id]],
  ])('combines %s', async (_label, query, expected) => {
    const body = await getPage(query());

    expect(ids(body.items)).toEqual(expected());
    expect(body.total).toBe(expected().length);
    expect(body.totalPages).toBe(1);
  });

  it.each([
    ['ingredient one with category B', () => `ingredient=${ingredientOne}&category=${categoryB}`],
    [
      'ingredient two with area Y and category B',
      () => `ingredient=${ingredientTwo}&area=${areaY}&category=${categoryB}`,
    ],
    ['an unknown category', () => `category=${randomHexId()}`],
  ])('returns an empty page for %s', async (_label, query) => {
    const body = await getPage(query());

    expect(body).toMatchObject({ items: [], total: 0, totalPages: 0 });
  });

  it('paginates the filtered result', async () => {
    const first = await getPage(`ingredient=${ingredientOne}&limit=1&page=1`);
    const second = await getPage(`ingredient=${ingredientOne}&limit=1&page=2`);
    const third = await getPage(`ingredient=${ingredientOne}&limit=1&page=3`);

    expect(ids(first.items)).toEqual([r2.id]);
    expect(first).toMatchObject({ total: 2, page: 1, limit: 1, totalPages: 2 });
    expect(ids(second.items)).toEqual([r1.id]);
    expect(second).toMatchObject({ total: 2, page: 2, limit: 1, totalPages: 2 });
    expect(third).toMatchObject({ items: [], total: 2, page: 3 });
  });
});

describe('GET /api/recipes category and area filters', () => {
  it('walks every category page in database order', async () => {
    const expected = await oracleIds({ categoryId: categoryA });

    const { items, first } = await walkAll(`category=${categoryA}`);

    expect(ids(items)).toEqual(expected);
    expect(new Set(ids(items)).size).toBe(items.length);
    expect(first.total).toBe(expected.length);
    expect(first.totalPages).toBe(Math.ceil(expected.length / WALK_LIMIT));
    expect(ids(items)).toEqual(expect.arrayContaining([r1.id, r2.id]));
    expect(ids(items)).not.toContain(r3.id);
    expect(ids(items)).not.toContain(r4.id);
    expect(items.every((item) => item.categoryId === categoryA)).toBe(true);
  });

  it('walks every area page in database order', async () => {
    const expected = await oracleIds({ areaId: areaX });

    const { items, first } = await walkAll(`area=${areaX}`);

    expect(ids(items)).toEqual(expected);
    expect(new Set(ids(items)).size).toBe(items.length);
    expect(first.total).toBe(expected.length);
    expect(first.totalPages).toBe(Math.ceil(expected.length / WALK_LIMIT));
    expect(ids(items)).toEqual(expect.arrayContaining([r1.id, r3.id]));
    expect(ids(items)).not.toContain(r2.id);
    expect(ids(items)).not.toContain(r4.id);
    expect(items.every((item) => item.areaId === areaX)).toBe(true);
  });

  it('combines category and area against the database', async () => {
    const expected = await oracleIds({ categoryId: categoryA, areaId: areaX });

    const { items, first } = await walkAll(`category=${categoryA}&area=${areaX}`);

    expect(ids(items)).toEqual(expected);
    expect(first.total).toBe(expected.length);
    expect(first.totalPages).toBe(Math.ceil(expected.length / WALK_LIMIT));
    expect(ids(items)).toContain(r1.id);
    expect(items.every((item) => item.categoryId === categoryA && item.areaId === areaX)).toBe(
      true,
    );
  });
});
