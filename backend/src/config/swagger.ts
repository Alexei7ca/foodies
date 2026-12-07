import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';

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
  apis: [
    path.resolve(__dirname, '../presentation/routes/*.ts'),
    path.resolve(__dirname, '../presentation/routes/*.js'),
  ],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
