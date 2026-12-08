import { randomBytes } from 'node:crypto';
import { resolveTestDatabaseUrl } from './database-url';

const JWT_SECRET_BYTES = 24;

process.env.DATABASE_URL = resolveTestDatabaseUrl();
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ||= randomBytes(JWT_SECRET_BYTES).toString('hex');
process.env.CLOUDINARY_CLOUD_NAME = '';
process.env.CLOUDINARY_API_KEY = '';
process.env.CLOUDINARY_API_SECRET = '';
