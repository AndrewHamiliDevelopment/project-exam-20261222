// Each test run uses its own database, never the dev one. Override with TEST_DATABASE_URL.
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://wallet:wallet@localhost:5433/wallet_test';
