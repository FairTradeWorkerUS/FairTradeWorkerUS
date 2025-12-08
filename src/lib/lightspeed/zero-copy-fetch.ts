// LIGHTSPEED: Zero-copy data fetch utilities
// Direct Postgres access via @vercel/postgres-kysely for RSC

import { sql } from '@vercel/postgres';

/**
 * Direct Postgres query (zero-copy, no JSON parsing overhead)
 * Use in React Server Components
 */
export async function directQuery<T = any>(
  query: string,
  params?: any[]
): Promise<T[]> {
  try {
    const result = await sql.query(query, params || []);
    return result.rows as T[];
  } catch (error) {
    console.error('[LIGHTSPEED] Direct query error:', error);
    throw error;
  }
}

/**
 * Get single row (optimized for RSC)
 */
export async function directQueryOne<T = any>(
  query: string,
  params?: any[]
): Promise<T | null> {
  const results = await directQuery<T>(query, params);
  return results[0] || null;
}

/**
 * Edge Config read (< 1ms)
 * For feature flags and territory configs ≤ 8KB
 */
export async function readEdgeConfig(key: string): Promise<any> {
  try {
    // In production, use Vercel Edge Config
    // @vercel/edge-config doesn't work in all environments, so fallback to KV
    if (typeof window === 'undefined' && process.env.EDGE_CONFIG) {
      const { get } = await import('@vercel/edge-config');
      return await get(key);
    }
    
    // Fallback to KV
    if (typeof window !== 'undefined' && window.spark?.kv) {
      return await window.spark.kv.get(key);
    }
    
    return null;
  } catch (error) {
    console.warn('[LIGHTSPEED] Edge Config read failed:', error);
    return null;
  }
}
