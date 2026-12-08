import { ResponseConfig } from '@asteasolutions/zod-to-openapi';
import { ZodType } from 'zod';

export const jsonResponseContent = (schema: ZodType): Pick<ResponseConfig, 'content'> => ({
  content: { 'application/json': { schema } },
});

export const errorResponse = (description: string): ResponseConfig => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
});
