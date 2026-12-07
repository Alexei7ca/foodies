import { Router } from 'express';
import { CatalogController } from '../controllers/catalog.controller';

export function createCategoriesRouter(catalogController: CatalogController): Router {
  const router = Router();

  /**
   * @openapi
   * /categories:
   *   get:
   *     summary: List all recipe categories
   *     tags:
   *       - Catalog
   *     responses:
   *       200:
   *         description: List of recipe categories
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 items:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: string
   *                       name:
   *                         type: string
   */
  router.get('/', catalogController.getCategories);

  return router;
}

export function createAreasRouter(catalogController: CatalogController): Router {
  const router = Router();

  /**
   * @openapi
   * /areas:
   *   get:
   *     summary: List all cuisine areas (regions)
   *     tags:
   *       - Catalog
   *     responses:
   *       200:
   *         description: List of cuisine areas
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 items:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: string
   *                       name:
   *                         type: string
   */
  router.get('/', catalogController.getAreas);

  return router;
}

export function createIngredientsRouter(catalogController: CatalogController): Router {
  const router = Router();

  /**
   * @openapi
   * /ingredients:
   *   get:
   *     summary: List all available ingredients
   *     tags:
   *       - Catalog
   *     responses:
   *       200:
   *         description: List of ingredients
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 items:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: string
   *                       name:
   *                         type: string
   *                       description:
   *                         type: string
   *                         nullable: true
   *                       img:
   *                         type: string
   *                         nullable: true
   */
  router.get('/', catalogController.getIngredients);

  return router;
}

export function createTestimonialsRouter(catalogController: CatalogController): Router {
  const router = Router();

  /**
   * @openapi
   * /testimonials:
   *   get:
   *     summary: List user testimonials
   *     tags:
   *       - Catalog
   *     responses:
   *       200:
   *         description: List of testimonials with author names
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 items:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: string
   *                       ownerId:
   *                         type: string
   *                       ownerName:
   *                         type: string
   *                       testimonial:
   *                         type: string
   */
  router.get('/', catalogController.getTestimonials);

  return router;
}
