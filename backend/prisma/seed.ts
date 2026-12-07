import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse/sync';

const prisma = new PrismaClient();
const SEED_DATA_DIR = path.resolve(__dirname, 'seed-data');

interface AreaRow {
  id: string;
  name: string;
}

interface CategoryRow {
  id: string;
  name: string;
}

interface IngredientRow {
  id: string;
  name: string;
  description: string;
  img: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

interface TestimonialRow {
  id: string;
  owner_id: string;
  testimonial: string;
}

interface RecipeRow {
  id: string;
  title: string;
  category: string;
  area: string;
  instructions: string;
  description: string;
  thumb: string;
  preview: string;
  time: string;
  owner_id: string;
}

interface RecipeIngredientRow {
  recipe_id: string;
  ingredient_id: string;
  measure: string;
}

function readCsv<T>(fileName: string): T[] {
  const filePath = path.join(SEED_DATA_DIR, fileName);
  const content = fs.readFileSync(filePath, 'utf-8');
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as T[];
}

function parseOptionalInt(raw: string): number | null {
  if (!raw) {
    return null;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

async function seed(): Promise<void> {
  console.log('Starting idempotent PostgreSQL seed...');

  const areas = readCsv<AreaRow>('1_areas.csv');
  const categories = readCsv<CategoryRow>('2_categories.csv');
  const ingredients = readCsv<IngredientRow>('3_ingredients.csv');
  const users = readCsv<UserRow>('4_users.csv');
  const testimonials = readCsv<TestimonialRow>('5_testimonials.csv');
  const recipes = readCsv<RecipeRow>('6_recipes.csv');
  const recipeIngredients = readCsv<RecipeIngredientRow>('7_recipe_ingredients.csv');

  const areaByName = new Map(areas.map((a) => [a.name, a.id]));
  const categoryByName = new Map(categories.map((c) => [c.name, c.id]));

  const areasResult = await prisma.area.createMany({
    data: areas.map((a) => ({ id: a.id, name: a.name })),
    skipDuplicates: true,
  });

  const categoriesResult = await prisma.category.createMany({
    data: categories.map((c) => ({ id: c.id, name: c.name })),
    skipDuplicates: true,
  });

  const ingredientsResult = await prisma.ingredient.createMany({
    data: ingredients.map((i) => ({
      id: i.id,
      name: i.name,
      description: i.description || null,
      img: i.img || null,
    })),
    skipDuplicates: true,
  });

  const usersResult = await prisma.user.createMany({
    data: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email.toLowerCase(),
      avatar: u.avatar || null,
    })),
    skipDuplicates: true,
  });

  const testimonialsResult = await prisma.testimonial.createMany({
    data: testimonials.map((t) => ({
      id: t.id,
      ownerId: t.owner_id,
      testimonial: t.testimonial,
    })),
    skipDuplicates: true,
  });

  const recipeRecords = recipes.map((r) => {
    const categoryId = categoryByName.get(r.category);
    const areaId = areaByName.get(r.area);
    if (!categoryId) {
      throw new Error(`Unknown category "${r.category}" on recipe ${r.id}`);
    }
    if (!areaId) {
      throw new Error(`Unknown area "${r.area}" on recipe ${r.id}`);
    }
    return {
      id: r.id,
      title: r.title,
      categoryId,
      areaId,
      instructions: r.instructions,
      description: r.description,
      thumb: r.thumb || null,
      preview: r.preview || null,
      time: parseOptionalInt(r.time),
      ownerId: r.owner_id,
    };
  });

  const recipesResult = await prisma.recipe.createMany({
    data: recipeRecords,
    skipDuplicates: true,
  });

  const recipeIngredientsResult = await prisma.recipeIngredient.createMany({
    data: recipeIngredients.map((ri) => ({
      recipeId: ri.recipe_id,
      ingredientId: ri.ingredient_id,
      measure: ri.measure,
    })),
    skipDuplicates: true,
  });

  console.log('Seed completed successfully:', {
    areasInserted: areasResult.count,
    categoriesInserted: categoriesResult.count,
    ingredientsInserted: ingredientsResult.count,
    usersInserted: usersResult.count,
    testimonialsInserted: testimonialsResult.count,
    recipesInserted: recipesResult.count,
    recipeIngredientsInserted: recipeIngredientsResult.count,
  });
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
