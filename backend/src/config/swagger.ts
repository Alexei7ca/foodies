import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';
import { openApiPaths } from './openapi';

const routesDir = path.resolve(__dirname, '../presentation/routes');

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Foodies API',
      version: '1.0.0',
      description: 'REST API documentation for the Foodies recipe platform.',
    },
    servers: [
      {
        url: '/api',
        description: 'API base path',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'error' },
            code: { type: 'string', example: 'BAD_REQUEST' },
            message: { type: 'string', example: 'Validation failed' },
          },
        },
      },
    },
  },
  apis: [`${routesDir}/*.ts`, `${routesDir}/*.js`],
};

const jsdocSpec = swaggerJsdoc(swaggerOptions) as { paths: Record<string, unknown> };

export const swaggerSpec = { ...jsdocSpec, paths: { ...jsdocSpec.paths, ...openApiPaths } };
