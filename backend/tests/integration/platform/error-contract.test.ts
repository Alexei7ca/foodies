import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  buildTestApp,
  CatalogRefs,
  disconnectDatabase,
  postRecipe,
  randomHexId,
  recipeFields,
  RegisteredUser,
  registerUser,
  seedRefs,
} from '../support/test-app';

interface SchemaObject {
  type?: string;
  required?: string[];
  properties?: Record<string, SchemaObject>;
  items?: SchemaObject;
}

interface ResponseObject {
  description: string;
  content?: { 'application/json'?: { schema?: { $ref?: string } } };
}

const ERROR_SCHEMA_REF = '#/components/schemas/ErrorResponse';

const { app } = buildTestApp();

let errorSchema: SchemaObject;
let paths: Record<string, Record<string, { responses: Record<string, ResponseObject> }>>;
let refs: CatalogRefs;
let user: RegisteredUser;

beforeAll(async () => {
  const docs = await request(app).get('/api/docs.json').expect(200);
  errorSchema = docs.body.components.schemas.ErrorResponse;
  paths = docs.body.paths;
  refs = await seedRefs(app);
  user = await registerUser(app, 'error-contract');
});

afterAll(async () => {
  await disconnectDatabase();
});

function expectMatchesErrorSchema(body: Record<string, unknown>): void {
  const documented = Object.keys(errorSchema.properties ?? {});

  expect(documented).toEqual(expect.arrayContaining(Object.keys(body)));
  expect(body.status).toBe('error');
  expect(typeof body.code).toBe('string');
  expect(typeof body.message).toBe('string');
}

describe('ErrorResponse schema', () => {
  it('documents optional validation details as path and message pairs', () => {
    const details = errorSchema.properties?.details;

    expect(details?.type).toBe('array');
    expect(details?.items?.required).toEqual(['path', 'message']);
    expect(details?.items?.properties?.path?.type).toBe('string');
    expect(details?.items?.properties?.message?.type).toBe('string');
    expect(errorSchema.required ?? []).not.toContain('details');
  });

  it('is referenced by recipe error responses with the runtime not found message', () => {
    const notFound = paths['/recipes/{id}'].get.responses['404'];

    expect(notFound.description).toBe('Recipe not found');
    expect(notFound.content?.['application/json']?.schema?.$ref).toBe(ERROR_SCHEMA_REF);
  });
});

describe('error bodies on the wire', () => {
  it('returns query validation errors with documented details', async () => {
    const response = await request(app).get('/api/recipes?limit=0').expect(400);

    expectMatchesErrorSchema(response.body);
    expect(response.body).toMatchObject({ code: 'BAD_REQUEST', message: 'Validation failed' });
    expect(response.body.details).toEqual([{ path: 'query.limit', message: expect.any(String) }]);
  });

  it('keeps body paths for unknown recipe references', async () => {
    const response = await postRecipe(
      app,
      user.token,
      recipeFields(refs, { categoryId: randomHexId() }),
    ).expect(400);

    expectMatchesErrorSchema(response.body);
    expect(response.body.details).toEqual([
      { path: 'body.categoryId', message: 'Category not found' },
    ]);
  });

  it('omits details from ordinary errors', async () => {
    const response = await request(app).get(`/api/recipes/${randomHexId()}`).expect(404);

    expectMatchesErrorSchema(response.body);
    expect(response.body).toEqual({
      status: 'error',
      code: 'NOT_FOUND',
      message: 'Recipe not found',
    });
  });
});
