import { Redis } from '@upstash/redis';
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
// In-memory fallback for local dev only (resets on restart; not for production)
const mem = (globalThis.__mem ||= { kv: new Map(), h: new Map() });

export const db = {
  get: async (k) => (redis ? redis.get(k) : mem.kv.get(k) ?? null),
  set: async (k, v) => (redis ? redis.set(k, v) : void mem.kv.set(k, v)),
  hall: async (k) => (redis ? (await redis.hgetall(k)) || {} : Object.fromEntries(mem.h.get(k) || [])),
  hset: async (k, f, v) => {
    if (redis) return redis.hset(k, { [f]: v });
    if (!mem.h.has(k)) mem.h.set(k, new Map());
    mem.h.get(k).set(f, v);
  },
  hdel: async (k, f) => (redis ? redis.hdel(k, f) : void mem.h.get(k)?.delete(f)),
  del: async (k) => (redis ? redis.del(k) : void mem.h.delete(k)),
};
