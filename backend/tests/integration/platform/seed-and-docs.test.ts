import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { prismaClient } from '../../../src/infrastructure/database/prisma-client';
import { resolveTestDatabaseUrl } from '../database-url';
import { BACKEND_DIR } from '../global-setup';
import { buildTestApp, disconnectDatabase } from '../support/test-app';

const SEED_TIMEOUT_MS = 120000;
const EXPECTED_CATEGORIES = 15;
const EXPECTED_AREAS = 27;
const EXPECTED_INGREDIENTS = 574;
const MIN_SEEDED_RECIPES = 285;
const EXPECTED_SEEDED_RECIPE_INGREDIENTS = 2990;

const { app } = buildTestApp();

afterAll(async () => {
  await disconnectDatabase();
});

function readSeededRecipeIds(): string[] {
  const content = fs.readFileSync(
    path.join(BACKEND_DIR, 'prisma', 'seed-data', '6_recipes.csv'),
    'utf-8',
  );
  const rows: { id: string }[] = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return rows.map((row) => row.id);
}

async function countSeededData(recipeIds: string[]): Promise<number[]> {
  return Promise.all([
    prismaClient.category.count(),
    prismaClient.area.count(),
    prismaClient.ingredient.count(),
    prismaClient.recipe.count({ where: { id: { in: recipeIds } } }),
    prismaClient.recipeIngredient.count({ where: { recipeId: { in: recipeIds } } }),
  ]);
}

describe('seed', () => {
  it(
    'is idempotent when run again',
    async () => {
      const recipeIds = readSeededRecipeIds();
      const expected = [
        EXPECTED_CATEGORIES,
        EXPECTED_AREAS,
        EXPECTED_INGREDIENTS,
        recipeIds.length,
        EXPECTED_SEEDED_RECIPE_INGREDIENTS,
      ];

      expect(recipeIds.length).toBeGreaterThanOrEqual(MIN_SEEDED_RECIPES);
      await expect(countSeededData(recipeIds)).resolves.toEqual(expected);

      execFileSync('npx', ['tsx', 'prisma/seed.ts'], {
        cwd: BACKEND_DIR,
        env: { ...process.env, DATABASE_URL: resolveTestDatabaseUrl() },
        stdio: 'pipe',
      });

      await expect(countSeededData(recipeIds)).resolves.toEqual(expected);
    },
    SEED_TIMEOUT_MS,
  );
});

describe('GET /api/docs.json', () => {
  const expectedOperations: [string, string[]][] = [
    ['/recipes', ['get', 'post']],
    ['/recipes/popular', ['get']],
    ['/recipes/own', ['get']],
    ['/recipes/favorites', ['get']],
    ['/recipes/users/{userId}', ['get']],
    ['/recipes/{id}', ['get', 'delete']],
    ['/recipes/{id}/favorites', ['post', 'delete']],
    ['/users/{userId}/followers', ['get']],
    ['/users/following', ['get']],
    ['/users/{userId}/follow', ['post', 'delete']],
  ];

  it.each(expectedOperations)('documents %s', async (docPath, methods) => {
    const response = await request(app).get('/api/docs.json').expect(200);
    const operations: Record<string, unknown> | undefined = response.body.paths?.[docPath];

    expect(operations).toBeDefined();
    expect(Object.keys(operations ?? {})).toEqual(expect.arrayContaining(methods));
  });

  it('documents the multipart recipe upload body', async () => {
    const response = await request(app).get('/api/docs.json').expect(200);

    expect(response.body.paths['/recipes'].post.requestBody.content).toHaveProperty([
      'multipart/form-data',
    ]);
  });
});
