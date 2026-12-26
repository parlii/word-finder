/** @jest-environment node */
import { getRedisClient } from '@/lib/kv';

jest.unmock('redis');

it('gives up instead of hanging when Redis is unreachable', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  process.env.REDIS_URL = 'redis://127.0.0.1:1';
  await expect(getRedisClient()).resolves.toBeNull();
}, 4000);
