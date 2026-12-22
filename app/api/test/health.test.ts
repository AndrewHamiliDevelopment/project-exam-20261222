import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { createPool } from '../src/db/pool';
import { TEST_DATABASE_URL } from './db';

const pool = createPool(TEST_DATABASE_URL);
afterAll(() => pool.end());

describe('GET /api/health', () => {
  it('reports that the API can reach Postgres', async () => {
    const res = await request(createApp({ pool })).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'up' });
  });
});
