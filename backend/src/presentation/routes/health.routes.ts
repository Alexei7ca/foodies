import { Router } from 'express';
import { HealthController } from '../controllers/health.controller';

export function createHealthRouter(healthController: HealthController): Router {
  const router = Router();

  /**
   * @openapi
   * /health:
   *   get:
   *     summary: Health check
   *     description: Verifies API responsiveness and PostgreSQL database connectivity.
   *     tags:
   *       - System
   *     responses:
   *       200:
   *         description: API and database are healthy
   *       503:
   *         description: Database connection degraded
   */
  router.get('/', healthController.getHealth);

  return router;
}
