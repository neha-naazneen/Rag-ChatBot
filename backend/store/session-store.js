import Redis from 'ioredis';
import 'dotenv/config';

const { REDIS_URL, SESSION_TTL = 86400 } = process.env; // default 24h
export const redis = new Redis(REDIS_URL);

// Keys: session:{id}:messages  (list of JSON strings)
export async function pushMessage(sessionId, role, content) {
  const key = `session:${sessionId}:messages`;
  const msg = JSON.stringify({ role, content, ts: Date.now() });

  await redis.rpush(key, msg);

  // Ensure TTL is set on every write (refreshes expiry)
  await redis.expire(key, SESSION_TTL);
}

export async function getHistory(sessionId, limit = 100) {
  const key = `session:${sessionId}:messages`;
  const items = await redis.lrange(key, -limit, -1);
  return items.map(JSON.parse);
}

export async function clearSession(sessionId) {
  await redis.del(`session:${sessionId}:messages`);
}
