import pg from 'pg';

// BIGINT (int8, OID 20) comes back as a string by default. Amounts are capped far
// below 2^53, so parsing to a JS number is safe.
pg.types.setTypeParser(20, (value) => Number(value));

export type Pool = pg.Pool;

export function createPool(connectionString: string): Pool {
  return new pg.Pool({ connectionString });
}
