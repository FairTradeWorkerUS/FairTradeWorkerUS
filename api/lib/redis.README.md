# Redis Integration

This module provides a Redis client utility for caching, session storage, and real-time data management.

## Setup

1. **Install Redis** (if not already installed):
   ```bash
   npm install redis
   ```

2. **Set Environment Variable**:
   Add to your `.env` file:
   ```
   REDIS_URL=redis://localhost:6379
   ```
   
   For production (e.g., Redis Cloud, Upstash):
   ```
   REDIS_URL=rediss://username:password@host:port
   ```

## Usage

### Basic Usage in API Routes

```typescript
import { redisOps } from '@/api/lib/redis';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Get value from Redis
  const value = await redisOps.get('my-key');
  
  return NextResponse.json({ value });
}

export async function POST(request: NextRequest) {
  const { key, value } = await request.json();
  
  // Set value in Redis with 1 hour expiration
  await redisOps.set(key, value, { EX: 3600 });
  
  return NextResponse.json({ success: true });
}
```

### Advanced Usage

```typescript
import { withRedis } from '@/api/lib/redis';

// Custom operations with error handling
const result = await withRedis(async (client) => {
  // Use client directly for advanced operations
  await client.hSet('user:123', { name: 'John', email: 'john@example.com' });
  return await client.hGetAll('user:123');
}, {}); // fallback value if Redis fails
```

### Available Operations

- `redisOps.get(key)` - Get string value
- `redisOps.set(key, value, options?)` - Set string value
- `redisOps.del(key)` - Delete key
- `redisOps.exists(key)` - Check if key exists
- `redisOps.expire(key, seconds)` - Set expiration
- `redisOps.mGet(keys)` - Get multiple keys
- `redisOps.mSet(keyValues)` - Set multiple key-value pairs
- `redisOps.incr(key)` - Increment number
- `redisOps.incrBy(key, increment)` - Increment by amount
- `redisOps.decr(key)` - Decrement number
- `redisOps.keys(pattern)` - Get keys matching pattern
- `redisOps.getJSON<T>(key)` - Get and parse JSON
- `redisOps.setJSON<T>(key, value, options?)` - Set JSON value

## Example API Routes

- `/api/redis/item` - Basic get/set example
- `/api/redis/example` - More comprehensive example

## Connection Management

The Redis client uses a singleton pattern:
- Connection is created on first use
- Connection is reused across requests
- Automatic reconnection on failure
- Graceful error handling with fallbacks

## Production Considerations

1. **Use Redis Cloud or Upstash** for managed Redis
2. **Enable TLS** in production (`rediss://` instead of `redis://`)
3. **Set appropriate TTLs** to prevent memory issues
4. **Monitor connection health** and implement circuit breakers
5. **Use connection pooling** for high-traffic applications

## Error Handling

All operations include error handling:
- Connection errors are logged
- Operations can provide fallback values
- Failed operations throw errors that can be caught

## Testing

For local development, you can use:
- **Docker**: `docker run -d -p 6379:6379 redis:alpine`
- **Homebrew** (Mac): `brew install redis && brew services start redis`
- **Redis Cloud**: Free tier available at https://redis.com/cloud/

