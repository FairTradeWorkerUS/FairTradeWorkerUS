// LIGHTSPEED: Pre-warm endpoints for edge functions
// Hit every 45s to keep instances warm

const PREWARM_INTERVAL_MS = 45000; // 45 seconds

interface PrewarmConfig {
  edgeFunctions: string[];
  vercelRoutes?: string[];
}

const PREWARM_CONFIG: PrewarmConfig = {
  edgeFunctions: [
    '/functions/v1/escrow-release',
    '/functions/v1/payout-instant',
    '/functions/v1/loyalty-ledger',
    '/functions/v1/trigger-weird-pizza',
  ],
  vercelRoutes: [
    '/api/health',
    '/api/jobs',
    '/api/contractors',
  ],
};

/**
 * Pre-warm an edge function endpoint
 */
async function prewarmEndpoint(url: string): Promise<void> {
  try {
    const response = await fetch(`${url}/__warm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ warm: true }),
    });
    
    if (response.ok) {
      console.log(`[LIGHTSPEED] Pre-warmed: ${url}`);
    }
  } catch (error) {
    // Silent fail - pre-warming is best-effort
    console.warn(`[LIGHTSPEED] Pre-warm failed for ${url}:`, error);
  }
}

/**
 * Start pre-warming interval (client-side only)
 */
export function startPrewarming(baseUrl: string = ''): () => void {
  if (typeof window === 'undefined') {
    // Server-side: return no-op cleanup
    return () => {};
  }

  const intervalId = setInterval(() => {
    // Pre-warm edge functions
    PREWARM_CONFIG.edgeFunctions.forEach(endpoint => {
      const fullUrl = baseUrl ? `${baseUrl}${endpoint}` : endpoint;
      prewarmEndpoint(fullUrl).catch(() => {
        // Silent fail
      });
    });

    // Pre-warm Vercel routes (via prefetch)
    PREWARM_CONFIG.vercelRoutes?.forEach(route => {
      const fullUrl = baseUrl ? `${baseUrl}${route}` : route;
      // Use link prefetch for routes
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = fullUrl;
      document.head.appendChild(link);
      
      // Clean up after a bit
      setTimeout(() => link.remove(), 1000);
    });
  }, PREWARM_INTERVAL_MS);

  // Initial pre-warm
  PREWARM_CONFIG.edgeFunctions.forEach(endpoint => {
    const fullUrl = baseUrl ? `${baseUrl}${endpoint}` : endpoint;
    prewarmEndpoint(fullUrl).catch(() => {});
  });

  // Return cleanup function
  return () => clearInterval(intervalId);
}
