import { describe, expect, it } from 'vitest';
import { createRecipeBodySchema } from '../../../src/presentation/validators/recipe.validator';

const INGREDIENT_A = '640c2dd963a319ea671e367e';
const INGREDIENT_B = '640c2dd963a319ea671e3687';

const validBody = {
  title: '  Borscht  ',
  description: 'Beet soup',
  instructions: 'Cook it slowly',
  categoryId: '6462a6cd4c3d0ddd28897f8a',
  areaId: '6462a6f04c3d0ddd28897f9b',
  time: '45',
  ingredients: JSON.stringify([
    { ingredientId: INGREDIENT_A, measure: '2 beets' },
    { ingredientId: INGREDIENT_B, measure: '1 l' },
  ]),
};

function issuePaths(body: Record<string, unknown>): string[] {
  const result = createRecipeBodySchema.safeParse(body);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('createRecipeBodySchema', () => {
  it('parses multipart strings into a typed payload and drops unknown fields', () => {
    const parsed = createRecipeBodySchema.parse({ ...validBody, ownerId: 'f'.repeat(24) });

    expect(parsed).toEqual({
      title: 'Borscht',
      description: 'Beet soup',
      instructions: 'Cook it slowly',
      categoryId: validBody.categoryId,
      areaId: validBody.areaId,
      time: 45,
      ingredients: [
        { ingredientId: INGREDIENT_A, measure: '2 beets' },
        { ingredientId: INGREDIENT_B, measure: '1 l' },
      ],
    });
    expect(parsed).not.toHaveProperty('ownerId');
  });

  it('accepts the documented boundary values', () => {
    expect(
      issuePaths({
        ...validBody,
        title: 't'.repeat(255),
        description: 'd'.repeat(200),
        instructions: 'i'.repeat(1000),
        time: '1',
      }),
    ).toEqual([]);
    expect(issuePaths({ ...validBody, time: '10000' })).toEqual([]);
  });

  it.each([
    ['title', { title: '   ' }],
    ['title', { title: '' }],
    ['title', { title: 't'.repeat(256) }],
    ['description', { description: '' }],
    ['description', { description: 'd'.repeat(201) }],
    ['instructions', { instructions: '   ' }],
    ['instructions', { instructions: 'i'.repeat(1001) }],
    ['time', { time: '0' }],
    ['time', { time: '10001' }],
    ['time', { time: '1.5' }],
    ['time', { time: 'soon' }],
    ['categoryId', { categoryId: 'not-an-id' }],
    ['areaId', { areaId: 'A'.repeat(24) }],
  ])('rejects an invalid %s', (path, override) => {
    expect(issuePaths({ ...validBody, ...override })).toContain(path);
  });

  it.each([
    ['malformed JSON', '[{"ingredientId":'],
    ['an empty list', '[]'],
    ['a non-array value', '{"ingredientId":"640c2dd963a319ea671e367e","measure":"1"}'],
    [
      'duplicate ingredients',
      JSON.stringify([
        { ingredientId: INGREDIENT_A, measure: '1' },
        { ingredientId: INGREDIENT_A, measure: '2' },
      ]),
    ],
    ['an empty measure', JSON.stringify([{ ingredientId: INGREDIENT_A, measure: '  ' }])],
    [
      'a malformed ingredient id',
      JSON.stringify([{ ingredientId: 'not-a-hex-id', measure: '1 g' }]),
    ],
    [
      'a measure over 100 chars',
      JSON.stringify([{ ingredientId: INGREDIENT_A, measure: 'm'.repeat(101) }]),
    ],
    [
      'more than 50 items',
      JSON.stringify(
        Array.from({ length: 51 }, (_, index) => ({
          ingredientId: index.toString(16).padStart(24, '0'),
          measure: '1',
        })),
      ),
    ],
  ])('rejects ingredients given as %s', (_label, ingredients) => {
    expect(issuePaths({ ...validBody, ingredients })[0]).toMatch(/^ingredients/);
  });

  it('requires every field', () => {
    expect(issuePaths({})).toEqual(
      expect.arrayContaining([
        'title',
        'description',
        'instructions',
        'categoryId',
        'areaId',
        'time',
        'ingredients',
      ]),
    );
  });
});
