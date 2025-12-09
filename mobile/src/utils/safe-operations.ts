// Safe Operations Utilities for Mobile
// Defensive programming patterns to prevent bugs and handle errors gracefully

// Safe JSON parse with validation
export function safeJsonParse<T>(
  json: string,
  validator?: (data: unknown) => data is T,
  fallback?: T
): T | null {
  try {
    const parsed = JSON.parse(json);
    if (validator && !validator(parsed)) {
      console.warn('JSON validation failed:', parsed);
      return fallback ?? null;
    }
    return parsed as T;
  } catch (error) {
    console.error('JSON parse error:', error);
    return fallback ?? null;
  }
}

// Type guard utilities
export const typeGuards = {
  isString: (value: unknown): value is string => typeof value === 'string',
  isNumber: (value: unknown): value is number => typeof value === 'number' && !isNaN(value),
  isBoolean: (value: unknown): value is boolean => typeof value === 'boolean',
  isArray: <T>(value: unknown, itemGuard?: (item: unknown) => item is T): value is T[] =>
    Array.isArray(value) && (!itemGuard || value.every(itemGuard)),
  isObject: (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value),
  isDate: (value: unknown): value is Date =>
    value instanceof Date && !isNaN(value.getTime()),
  isNonEmptyString: (value: unknown): value is string =>
    typeof value === 'string' && value.trim().length > 0,
  isPositiveNumber: (value: unknown): value is number =>
    typeof value === 'number' && !isNaN(value) && value > 0,
  isEmail: (value: unknown): value is string =>
    typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  isPhoneNumber: (value: unknown): value is string =>
    typeof value === 'string' && /^\+?[\d\s\-().]{10,}$/.test(value),
  isZipCode: (value: unknown): value is string =>
    typeof value === 'string' && /^\d{5}(-\d{4})?$/.test(value),
};

// Safe number operations
export const safeNumber = {
  parse: (value: unknown, fallback = 0): number => {
    if (typeof value === 'number' && !isNaN(value)) return value;
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? fallback : parsed;
    }
    return fallback;
  },

  parseInt: (value: unknown, fallback = 0, radix = 10): number => {
    if (typeof value === 'number' && !isNaN(value)) return Math.floor(value);
    if (typeof value === 'string') {
      const parsed = parseInt(value, radix);
      return isNaN(parsed) ? fallback : parsed;
    }
    return fallback;
  },

  clamp: (value: number, min: number, max: number): number => {
    return Math.min(Math.max(value, min), max);
  },

  round: (value: number, decimals = 0): number => {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  },

  percentage: (value: number, total: number, decimals = 2): number => {
    if (total === 0) return 0;
    return safeNumber.round((value / total) * 100, decimals);
  },

  isInRange: (value: number, min: number, max: number): boolean => {
    return value >= min && value <= max;
  },

  formatCurrency: (value: number, currency = 'USD', locale = 'en-US'): string => {
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
    } catch {
      return `$${value.toFixed(2)}`;
    }
  },

  formatCompact: (value: number, locale = 'en-US'): string => {
    try {
      return new Intl.NumberFormat(locale, { notation: 'compact' }).format(value);
    } catch {
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
      if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
      return value.toString();
    }
  },
};

// Safe string operations
export const safeString = {
  trim: (value: unknown): string => {
    if (typeof value === 'string') return value.trim();
    if (value == null) return '';
    return String(value).trim();
  },

  truncate: (value: string, maxLength: number, suffix = '...'): string => {
    if (value.length <= maxLength) return value;
    return value.substring(0, maxLength - suffix.length) + suffix;
  },

  capitalize: (value: string): string => {
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  },

  capitalizeWords: (value: string): string => {
    return value
      .split(' ')
      .map(word => safeString.capitalize(word))
      .join(' ');
  },

  sanitize: (value: string): string => {
    return value
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  },
};

// Safe object operations
export const safeObject = {
  get: <T>(obj: Record<string, unknown>, path: string, fallback?: T): T | undefined => {
    const keys = path.split('.');
    let current: unknown = obj;
    
    for (const key of keys) {
      if (current == null || typeof current !== 'object') return fallback;
      current = (current as Record<string, unknown>)[key];
    }
    
    return current as T | undefined;
  },

  has: (obj: Record<string, unknown>, path: string): boolean => {
    return safeObject.get(obj, path) !== undefined;
  },

  merge: <T extends object>(...objects: (Partial<T> | null | undefined)[]): T => {
    return objects.reduce((acc, obj) => {
      if (obj == null) return acc;
      return { ...acc, ...obj };
    }, {} as T) as T;
  },
};

// Error classification
export enum ErrorType {
  Network = 'NETWORK',
  Authentication = 'AUTHENTICATION',
  Authorization = 'AUTHORIZATION',
  Validation = 'VALIDATION',
  NotFound = 'NOT_FOUND',
  RateLimit = 'RATE_LIMIT',
  ServerError = 'SERVER_ERROR',
  Timeout = 'TIMEOUT',
  Unknown = 'UNKNOWN',
}

export function classifyError(error: unknown): { type: ErrorType; message: string; isRetryable: boolean } {
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return { type: ErrorType.Network, message: 'Network connection failed', isRetryable: true };
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('timeout') || error.name === 'AbortError') {
      return { type: ErrorType.Timeout, message: 'Request timed out', isRetryable: true };
    }
    
    if (message.includes('401') || message.includes('unauthorized')) {
      return { type: ErrorType.Authentication, message: 'Authentication required', isRetryable: false };
    }
    
    if (message.includes('403') || message.includes('forbidden')) {
      return { type: ErrorType.Authorization, message: 'Access denied', isRetryable: false };
    }
    
    if (message.includes('404') || message.includes('not found')) {
      return { type: ErrorType.NotFound, message: 'Resource not found', isRetryable: false };
    }
    
    if (message.includes('429') || message.includes('rate limit')) {
      return { type: ErrorType.RateLimit, message: 'Too many requests', isRetryable: true };
    }
    
    if (message.includes('5') || message.includes('server')) {
      return { type: ErrorType.ServerError, message: 'Server error', isRetryable: true };
    }
    
    if (message.includes('valid') || message.includes('invalid')) {
      return { type: ErrorType.Validation, message: error.message, isRetryable: false };
    }
  }

  return { type: ErrorType.Unknown, message: 'An unexpected error occurred', isRetryable: false };
}

// Safe promise wrapper
export const safePromise = {
  wrap: async <T>(promise: Promise<T>, fallback?: T): Promise<T | undefined> => {
    try {
      return await promise;
    } catch (error) {
      console.error('Promise error:', error);
      return fallback;
    }
  },

  allSettled: async <T>(promises: Promise<T>[]): Promise<Array<{ success: boolean; data?: T; error?: Error }>> => {
    const results = await Promise.allSettled(promises);
    return results.map(result => {
      if (result.status === 'fulfilled') {
        return { success: true, data: result.value };
      } else {
        return { success: false, error: result.reason instanceof Error ? result.reason : new Error(String(result.reason)) };
      }
    });
  },
};

// Retry utility
export async function retry<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delay = 1000,
  shouldRetry?: (error: unknown) => boolean
): Promise<T> {
  let lastError: unknown;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (shouldRetry && !shouldRetry(error)) {
        throw error;
      }
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delay * (attempt + 1)));
      }
    }
  }
  
  throw lastError;
}

// Debounce utility
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

// Throttle utility
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

