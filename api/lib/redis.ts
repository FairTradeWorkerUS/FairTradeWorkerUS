// Redis Client Utility
// Singleton pattern for Redis connection management

import { createClient, RedisClientType } from 'redis';

let redisClient: RedisClientType | null = null;
let isConnecting = false;
let connectionPromise: Promise<RedisClientType> | null = null;

/**
 * Get or create Redis client instance
 * Uses singleton pattern to reuse connection across requests
 */
export async function getRedisClient(): Promise<RedisClientType> {
  // If already connected, return existing client
  if (redisClient && redisClient.isReady) {
    return redisClient;
  }

  // If connection is in progress, wait for it
  if (isConnecting && connectionPromise) {
    return connectionPromise;
  }

  // Create new connection
  isConnecting = true;
  connectionPromise = (async () => {
    try {
      const client = createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        socket: {
          reconnectStrategy: (retries) => {
            if (retries > 10) {
              console.error('Redis: Max reconnection attempts reached');
              return new Error('Max reconnection attempts reached');
            }
            return Math.min(retries * 100, 3000);
          },
        },
      });

      client.on('error', (err) => {
        console.error('Redis Client Error:', err);
      });

      client.on('connect', () => {
        console.log('Redis: Connected');
      });

      client.on('ready', () => {
        console.log('Redis: Ready');
        isConnecting = false;
      });

      client.on('end', () => {
        console.log('Redis: Connection ended');
        redisClient = null;
        isConnecting = false;
        connectionPromise = null;
      });

      await client.connect();
      redisClient = client as RedisClientType;
      return redisClient;
    } catch (error) {
      isConnecting = false;
      connectionPromise = null;
      console.error('Redis connection error:', error);
      throw error;
    }
  })();

  return connectionPromise;
}

/**
 * Close Redis connection
 * Useful for cleanup in tests or shutdown
 */
export async function closeRedisClient(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    isConnecting = false;
    connectionPromise = null;
  }
}

/**
 * Helper function to safely execute Redis operations
 * Handles connection errors gracefully
 */
export async function withRedis<T>(
  operation: (client: RedisClientType) => Promise<T>,
  fallback?: T
): Promise<T> {
  try {
    const client = await getRedisClient();
    return await operation(client);
  } catch (error) {
    console.error('Redis operation error:', error);
    if (fallback !== undefined) {
      return fallback;
    }
    throw error;
  }
}

/**
 * Common Redis operations as helper functions
 */
export const redisOps = {
  /**
   * Get value from Redis
   */
  async get(key: string): Promise<string | null> {
    return withRedis(async (client) => {
      return await client.get(key);
    }, null);
  },

  /**
   * Set value in Redis
   */
  async set(key: string, value: string, options?: { EX?: number }): Promise<void> {
    await withRedis(async (client) => {
      if (options?.EX) {
        await client.setEx(key, options.EX, value);
      } else {
        await client.set(key, value);
      }
    });
  },

  /**
   * Delete key from Redis
   */
  async del(key: string): Promise<void> {
    await withRedis(async (client) => {
      await client.del(key);
    });
  },

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    return withRedis(async (client) => {
      const result = await client.exists(key);
      return result === 1;
    }, false);
  },

  /**
   * Set expiration on key
   */
  async expire(key: string, seconds: number): Promise<void> {
    await withRedis(async (client) => {
      await client.expire(key, seconds);
    });
  },

  /**
   * Get multiple keys
   */
  async mGet(keys: string[]): Promise<(string | null)[]> {
    return withRedis(async (client) => {
      if (keys.length === 0) return [];
      return await client.mGet(keys);
    }, []);
  },

  /**
   * Set multiple key-value pairs
   */
  async mSet(keyValues: Record<string, string>): Promise<void> {
    await withRedis(async (client) => {
      await client.mSet(keyValues);
    });
  },

  /**
   * Increment a number value
   */
  async incr(key: string): Promise<number> {
    return withRedis(async (client) => {
      return await client.incr(key);
    }, 0);
  },

  /**
   * Increment by a specific amount
   */
  async incrBy(key: string, increment: number): Promise<number> {
    return withRedis(async (client) => {
      return await client.incrBy(key, increment);
    }, 0);
  },

  /**
   * Decrement a number value
   */
  async decr(key: string): Promise<number> {
    return withRedis(async (client) => {
      return await client.decr(key);
    }, 0);
  },

  /**
   * Get all keys matching a pattern
   */
  async keys(pattern: string): Promise<string[]> {
    return withRedis(async (client) => {
      return await client.keys(pattern);
    }, []);
  },

  /**
   * Get JSON value (if using RedisJSON)
   */
  async getJSON<T>(key: string): Promise<T | null> {
    return withRedis(async (client) => {
      const value = await client.get(key);
      if (!value) return null;
      try {
        return JSON.parse(value) as T;
      } catch {
        return null;
      }
    }, null);
  },

  /**
   * Set JSON value (if using RedisJSON)
   */
  async setJSON<T>(key: string, value: T, options?: { EX?: number }): Promise<void> {
    await withRedis(async (client) => {
      const jsonString = JSON.stringify(value);
      if (options?.EX) {
        await client.setEx(key, options.EX, jsonString);
      } else {
        await client.set(key, jsonString);
      }
    });
  },
};

