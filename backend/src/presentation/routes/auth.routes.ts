import { RequestHandler, Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validateRequest } from '../middlewares/validate-request.middleware';
import { loginRequestSchema, registerRequestSchema } from '../validators/auth.validator';

export function createAuthRouter(
  authController: AuthController,
  authMiddleware: RequestHandler,
): Router {
  const router = Router();

  /**
   * @openapi
   * components:
   *   schemas:
   *     AuthUser:
   *       type: object
   *       properties:
   *         id:
   *           type: string
   *           example: "64c8d958249fae54bae90bb9"
   *         name:
   *           type: string
   *           example: "Alex"
   *         email:
   *           type: string
   *           format: email
   *           example: "alex@example.com"
   *         avatar:
   *           type: string
   *           nullable: true
   *           example: null
   *     AuthResponse:
   *       type: object
   *       properties:
   *         token:
   *           type: string
   *         user:
   *           $ref: '#/components/schemas/AuthUser'
   * /auth/register:
   *   post:
   *     summary: Register a new user
   *     description: Creates a user account, hashes the password, and issues a JWT for automatic login.
   *     tags:
   *       - Auth
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [name, email, password]
   *             properties:
   *               name:
   *                 type: string
   *                 minLength: 2
   *                 example: "Alex"
   *               email:
   *                 type: string
   *                 format: email
   *                 example: "alex@example.com"
   *               password:
   *                 type: string
   *                 minLength: 6
   *                 example: "Secret123!"
   *     responses:
   *       201:
   *         description: User registered and authenticated
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AuthResponse'
   *       400:
   *         description: Validation error
   *       409:
   *         description: Email already in use
   */
  router.post('/register', validateRequest(registerRequestSchema), authController.register);

  /**
   * @openapi
   * /auth/login:
   *   post:
   *     summary: Authenticate an existing user
   *     tags:
   *       - Auth
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password]
   *             properties:
   *               email:
   *                 type: string
   *                 format: email
   *                 example: "alex@example.com"
   *               password:
   *                 type: string
   *                 example: "Secret123!"
   *     responses:
   *       200:
   *         description: Authenticated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AuthResponse'
   *       401:
   *         description: Invalid email or password
   */
  router.post('/login', validateRequest(loginRequestSchema), authController.login);

  /**
   * @openapi
   * /auth/logout:
   *   post:
   *     summary: Log out the authenticated user
   *     description: Invalidates the user's active session token in the database.
   *     tags:
   *       - Auth
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       204:
   *         description: Successfully logged out
   *       401:
   *         description: Unauthorized
   */
  router.post('/logout', authMiddleware, authController.logout);

  return router;
}
