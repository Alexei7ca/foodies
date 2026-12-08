import { afterEach, describe, expect, it } from 'vitest';
import { resolveTestDatabaseUrl } from '../../integration/database-url';

const ORIGINAL = process.env.TEST_DATABASE_URL;

function resolveWith(value: string | undefined): string {
  if (value === undefined) {
    delete process.env.TEST_DATABASE_URL;
  } else {
    process.env.TEST_DATABASE_URL = value;
  }

  return resolveTestDatabaseUrl();
}

describe('resolveTestDatabaseUrl', () => {
  afterEach(() => {
    if (ORIGINAL === undefined) {
      delete process.env.TEST_DATABASE_URL;
    } else {
      process.env.TEST_DATABASE_URL = ORIGINAL;
    }
  });

  it.each([
    'postgresql://user:pass@localhost:5544/foodies_test?schema=public',
    'postgres://user:pass@127.0.0.1/foodies_test',
    'postgresql://user:pass@[::1]:5432/foodies_test',
  ])('accepts the local disposable database %s', (url) => {
    expect(resolveWith(url)).toBe(url);
  });

  it.each([
    ['missing', undefined],
    ['remote host', 'postgresql://user:pass@db.example.com:5432/foodies_test'],
    ['shared dev database', 'postgresql://user:pass@localhost:5433/foodies'],
    ['host override', 'postgresql://user:pass@localhost/foodies_test?host=db.example.com'],
    ['other protocol', 'mysql://user:pass@localhost/foodies_test'],
    ['not a url', 'foodies_test'],
  ])('rejects a %s', (_label, url) => {
    expect(() => resolveWith(url)).toThrow(/TEST_DATABASE_URL/);
  });
});
