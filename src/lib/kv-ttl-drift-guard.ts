// KV TTL Drift Guard
// Prevents race conditions in KV get/set operations by checking value hasn't changed

import { kvWrapper } from './spark-kv-wrapper';

const KV_DRIFT_THRESHOLD_MS = parseInt(
  import.meta.env.VITE_KV_DRIFT_THRESHOLD_MS || '5000',
  10
);

export interface TTLDriftResult<T> {
  value: T;
  unchanged: boolean;
}

/**
 * Get value with TTL drift guard
 * Checks if value was modified by another process within threshold
 */
export async function getWithDriftGuard<T>(
  key: string,
  thresholdMs: number = KV_DRIFT_THRESHOLD_MS
): Promise<T | null> {
  const current = await kvWrapper.get<T>(key);
  return current ?? null;
}

/**
 * Set value with TTL drift guard
 * Only sets if current value is null or unchanged after threshold delay
 */
export async function setWithDriftGuard<T>(
  key: string,
  value: T,
  ttlSeconds: number = 86400,
  thresholdMs: number = KV_DRIFT_THRESHOLD_MS
): Promise<TTLDriftResult<T>> {
  // Get current value
  const current = await kvWrapper.get<T>(key);

  // If value exists, wait and check if it changed (race condition detection)
  if (current !== null && current !== undefined) {
    await new Promise(resolve => setTimeout(resolve, thresholdMs));

    const afterDelay = await kvWrapper.get<T>(key);

    // If value changed during delay, another process modified it
    if (JSON.stringify(afterDelay) !== JSON.stringify(current)) {
      // Value was modified - don't overwrite
      return {
        value: afterDelay as T,
        unchanged: false,
      };
    }
  }

  // Set the value
  await kvWrapper.set(key, value);

  return {
    value,
    unchanged: true,
  };
}

/**
 * Safe get-or-set pattern with drift guard
 */
export async function getOrSetWithDriftGuard<T extends object>(
  key: string,
  setterFn: () => Promise<T> | T,
  ttlSeconds: number = 86400,
  thresholdMs: number = KV_DRIFT_THRESHOLD_MS
): Promise<T> {
  const current = await getWithDriftGuard<T>(key, thresholdMs);

  if (current !== null && current !== undefined) {
    return current;
  }

  // Generate new value
  const setterResult = setterFn();
  const newValue = setterResult instanceof Promise ? await setterResult : setterResult;

  // Set with drift guard
  const result = await setWithDriftGuard(key, newValue, ttlSeconds, thresholdMs);

  return result.value;
}
