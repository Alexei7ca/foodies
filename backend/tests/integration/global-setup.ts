import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { resolveTestDatabaseUrl } from './database-url';

export const BACKEND_DIR = path.resolve(__dirname, '../..');

export default function globalSetup(): void {
  const env = { ...process.env, DATABASE_URL: resolveTestDatabaseUrl() };
  const options = { cwd: BACKEND_DIR, env, stdio: 'inherit' as const };

  execFileSync('npx', ['prisma', 'migrate', 'deploy'], options);
  execFileSync('npx', ['tsx', 'prisma/seed.ts'], options);
}
