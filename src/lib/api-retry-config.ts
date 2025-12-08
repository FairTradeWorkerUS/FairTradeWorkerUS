// API Timeout & Retry Matrix Configuration
// Patch v2.0.1 - Specific timeout and retry configs per endpoint

export interface EndpointRetryConfig {
  timeout: number; // milliseconds
  retries: number;
  backoffMultiplier: number; // e.g., 1.5x means 1s, 1.5s, 2.25s
}

/**
 * Retry matrix for mutating endpoints
 */
export const API_RETRY_MATRIX: Record<string, EndpointRetryConfig> = {
  'POST /escrow/release': {
    timeout: 60000, // 60s
    retries: 3,
    backoffMultiplier: 1.5,
  },
  'POST /payout/instant': {
    timeout: 30000, // 30s
    retries: 2,
    backoffMultiplier: 2.0,
  },
  'POST /loyalty/credit': {
    timeout: 15000, // 15s
    retries: 2,
    backoffMultiplier: 1.0,
  },
};

/**
 * Get retry config for endpoint
 */
export function getRetryConfig(endpoint: string, method: string = 'GET'): EndpointRetryConfig {
  const key = `${method.toUpperCase()} ${endpoint}`;
  const config = API_RETRY_MATRIX[key];

  if (config) {
    return config;
  }

  // Default config
  return {
    timeout: 30000, // 30s
    retries: 3,
    backoffMultiplier: 1.5,
  };
}

/**
 * Calculate backoff delay
 */
export function calculateBackoffDelay(
  attempt: number,
  baseDelay: number,
  multiplier: number
): number {
  return baseDelay * Math.pow(multiplier, attempt);
}

/**
 * Export config for reuse in mobile
 */
export const API_CLIENT_RETRY_CONFIG = {
  default: {
    timeout: 30000,
    retries: 3,
    backoffMultiplier: 1.5,
  },
  endpoints: API_RETRY_MATRIX,
  getRetryConfig,
  calculateBackoffDelay,
};
