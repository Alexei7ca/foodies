const ALLOWED_PROTOCOLS = new Set(['postgres:', 'postgresql:']);
const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
const TEST_DATABASE_SUFFIX = '_test';
const HOST_OVERRIDE_PARAMS = ['host', 'hostaddr'];

function parseUrl(raw: string): URL {
  try {
    return new URL(raw);
  } catch {
    throw new Error('TEST_DATABASE_URL is not a valid URL');
  }
}

export function resolveTestDatabaseUrl(): string {
  const raw = process.env.TEST_DATABASE_URL;
  if (!raw) {
    throw new Error(
      'TEST_DATABASE_URL must point to a disposable local PostgreSQL database ending in _test',
    );
  }

  const url = parseUrl(raw);

  if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
    throw new Error('TEST_DATABASE_URL must use the postgres:// or postgresql:// protocol');
  }

  if (!LOCAL_HOSTNAMES.has(url.hostname)) {
    throw new Error('TEST_DATABASE_URL host must be localhost, 127.0.0.1 or ::1');
  }

  if (HOST_OVERRIDE_PARAMS.some((param) => url.searchParams.has(param))) {
    throw new Error('TEST_DATABASE_URL must not override the host through query parameters');
  }

  const databaseName = decodeURIComponent(url.pathname.slice(1));
  if (databaseName.includes('/') || !databaseName.endsWith(TEST_DATABASE_SUFFIX)) {
    throw new Error(`TEST_DATABASE_URL database name must end with ${TEST_DATABASE_SUFFIX}`);
  }

  return raw;
}
