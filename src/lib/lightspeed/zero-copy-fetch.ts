// LIGHTSPEED: Zero-copy data fetch utilities
// Direct Postgres access for RSC (when migrated to Next.js)
// Note: @vercel/postgres requires Next.js - making optional for now

/**
 * Direct Postgres query (zero-copy, no JSON parsing overhead)
 * Use in React Server Components (requires Next.js migration)
 * TODO: Implement when migrating to Next.js with @vercel/postgres
 */
export async function directQuery<T = any>(
  query: string,
  params?: any[]
): Promise<T[]> {
  // Fallback to Supabase client for now
  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(
    process.env.VITE_SUPABASE_URL || '',
    process.env.VITE_SUPABASE_ANON_KEY || ''
  );
  
  try {
    const { data, error } = await supabase.rpc('execute_query', {
      query_text: query,
      params: params || [],
    });
    
    if (error) throw error;
    return (data || []) as T[];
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
 * TODO: Use Vercel Edge Config when migrated to Next.js
 */
export async function readEdgeConfig(key: string): Promise<any> {
  try {
    // Fallback to KV (works in all environments)
    if (typeof window !== 'undefined' && window.spark?.kv) {
      return await window.spark.kv.get(key);
    }
    
    // Server-side: use environment variables or KV
    if (typeof window === 'undefined') {
      // Check env first (fastest)
      const envKey = `EDGE_CONFIG_${key.toUpperCase().replace(/-/g, '_')}`;
      if (process.env[envKey]) {
        return JSON.parse(process.env[envKey]);
      }
    }
    
    return null;
  } catch (error) {
    console.warn('[LIGHTSPEED] Edge Config read failed:', error);
    return null;
  }
}
