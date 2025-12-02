// Custom useKV hook that uses kvWrapper instead of window.spark.kv directly
// This prevents parse errors and 405 errors by using our wrapper with localStorage fallback

import { useState, useEffect, useCallback } from 'react';
import { kvWrapper } from '@/lib/spark-kv-wrapper';

export function useKV<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);

  // Load initial value from KV
  useEffect(() => {
    let mounted = true;
    
    kvWrapper.get<T>(key)
      .then((storedValue) => {
        if (mounted) {
          if (storedValue !== undefined) {
            setValue(storedValue);
          }
          setIsLoading(false);
        }
      })
      .catch((error) => {
        console.warn(`Failed to load KV key "${key}":`, error);
        if (mounted) {
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [key]);

  // Setter function that updates both state and KV
  const setKVValue = useCallback((newValue: T | ((prev: T) => T)) => {
    setValue((prevValue) => {
      const updatedValue = typeof newValue === 'function' 
        ? (newValue as (prev: T) => T)(prevValue)
        : newValue;
      
      // Save to KV asynchronously (don't await to avoid blocking UI)
      kvWrapper.set(key, updatedValue).catch((error) => {
        console.warn(`Failed to save KV key "${key}":`, error);
      });
      
      return updatedValue;
    });
  }, [key]);

  return [value, setKVValue];
}

