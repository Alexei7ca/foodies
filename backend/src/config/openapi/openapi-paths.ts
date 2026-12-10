import { OpenApiGeneratorV3, OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { registerRecipePaths } from './recipe-paths';
import { registerUserPaths } from './user-paths';

const registry = new OpenAPIRegistry();

registerRecipePaths(registry);
registerUserPaths(registry);

export const openApiPaths = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: '3.0.3',
  info: { title: '', version: '' },
}).paths;
