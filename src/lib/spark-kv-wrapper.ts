// Spark KV Wrapper - Wraps window.spark.kv with localStorage fallback
// Silently falls back to localStorage when Spark KV is unavailable

// Check if Spark KV is actually available
// We check if window.spark exists and has kv, but don't test it to avoid errors
let sparkKVAvailable: boolean | null = null;

function checkSparkKVAvailable(): boolean {
  if (sparkKVAvailable !== null) {
    return sparkKVAvailable;
  }

  // Check if Spark KV exists, but don't test it (to avoid 405 errors)
  if (typeof window === 'undefined' || !window.spark?.kv) {
    sparkKVAvailable = false;
    return false;
  }

  // Assume it's available if it exists
  // We'll catch errors in actual operations and mark it unavailable then
  sparkKVAvailable = true;
  return true;
}

// localStorage fallback functions
function localStorageGet<T>(key: string): T | undefined {
  try {
    const stored = localStorage.getItem(`kv_${key}`);
    return stored ? JSON.parse(stored) : undefined;
  } catch {
    return undefined;
  }
}

function localStorageSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`kv_${key}`, JSON.stringify(value));
  } catch (error) {
    // localStorage might be full or disabled
    console.warn('localStorage set failed:', error);
  }
}

function localStorageDelete(key: string): void {
  try {
    localStorage.removeItem(`kv_${key}`);
  } catch {
    // Ignore errors
  }
}

function localStorageKeys(): string[] {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('kv_')) {
        keys.push(key.substring(3)); // Remove 'kv_' prefix
      }
    }
    return keys;
  } catch {
    return [];
  }
}

// Wrapper that checks availability and falls back to localStorage silently
export const kvWrapper = {
  async get<T>(key: string): Promise<T | undefined> {
    const isAvailable = checkSparkKVAvailable();
    
    if (isAvailable && window.spark?.kv) {
      try {
        const result = await window.spark.kv.get<T>(key);
        return result;
      } catch (error: any) {
        // If Spark KV fails (e.g., 405 error, parse error), mark as unavailable and fall back silently
        // Check if it's a parse error specifically
        if (error?.message?.includes('parse') || error?.message?.includes('Parse') || error?.message?.includes('Failed to parse')) {
          console.warn(`KV parse error for key "${key}", falling back to localStorage:`, error.message);
        } else {
          console.warn(`KV error for key "${key}", falling back to localStorage:`, error?.message || error);
        }
        sparkKVAvailable = false;
        return localStorageGet<T>(key);
      }
    }
    
    return localStorageGet<T>(key);
  },

  async set<T>(key: string, value: T): Promise<void> {
    const isAvailable = checkSparkKVAvailable();
    
    if (isAvailable && window.spark?.kv) {
      try {
        await window.spark.kv.set(key, value);
        return;
      } catch (error: any) {
        // If Spark KV fails (e.g., 405 error, parse error), mark as unavailable and fall back silently
        if (error?.message?.includes('parse') || error?.message?.includes('Parse') || error?.message?.includes('Failed to parse')) {
          console.warn(`KV parse error for key "${key}", falling back to localStorage:`, error.message);
        } else {
          console.warn(`KV error for key "${key}", falling back to localStorage:`, error?.message || error);
        }
        sparkKVAvailable = false;
        localStorageSet(key, value);
        return;
      }
    }
    
    localStorageSet(key, value);
  },

  async delete(key: string): Promise<void> {
    const isAvailable = checkSparkKVAvailable();
    
    if (isAvailable && window.spark?.kv) {
      try {
        await window.spark.kv.delete(key);
        return;
      } catch (error) {
        // If Spark KV fails (e.g., 405 error), mark as unavailable and fall back silently
        sparkKVAvailable = false;
        localStorageDelete(key);
        return;
      }
    }
    
    localStorageDelete(key);
  },

  async keys(): Promise<string[]> {
    const isAvailable = checkSparkKVAvailable();
    
    if (isAvailable && window.spark?.kv) {
      try {
        return await window.spark.kv.keys();
      } catch (error) {
        // If Spark KV fails (e.g., 405 error), mark as unavailable and fall back silently
        sparkKVAvailable = false;
        return localStorageKeys();
      }
    }
    
    return localStorageKeys();
  },
};

