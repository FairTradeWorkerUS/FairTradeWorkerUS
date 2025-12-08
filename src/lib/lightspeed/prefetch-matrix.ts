// LIGHTSPEED: Prefetch & Preload Matrix
// Optimizes resource loading based on user intent

export interface PrefetchConfig {
  resource: string;
  method: 'prefetch' | 'preload' | 'modulepreload' | 'dns-prefetch';
  timing: 'hover' | 'intent' | 'idle' | 'eager';
  threshold?: number; // pixels from viewport or ms delay
}

const PREFETCH_MATRIX: PrefetchConfig[] = [
  {
    resource: '/jobs',
    method: 'prefetch',
    timing: 'hover',
    threshold: 50, // ms
  },
  {
    resource: '/contractors',
    method: 'prefetch',
    timing: 'hover',
    threshold: 50,
  },
  {
    resource: '/api/jobs',
    method: 'prefetch',
    timing: 'intent',
    threshold: 50,
  },
  {
    resource: '/fonts/nunito-sans-500.woff2',
    method: 'preload',
    timing: 'eager',
  },
  {
    resource: '/fonts/nunito-sans-700.woff2',
    method: 'preload',
    timing: 'eager',
  },
];

/**
 * Setup prefetch matrix
 */
export function setupPrefetchMatrix(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const cleanup: (() => void)[] = [];

  PREFETCH_MATRIX.forEach(config => {
    if (config.timing === 'hover') {
      // Prefetch on link hover
      const links = document.querySelectorAll(`a[href="${config.resource}"]`);
      links.forEach(link => {
        let timeoutId: number | null = null;
        
        const handleMouseEnter = () => {
          if (timeoutId) clearTimeout(timeoutId);
          timeoutId = window.setTimeout(() => {
            prefetchResource(config.resource, config.method);
          }, config.threshold || 0);
        };
        
        const handleMouseLeave = () => {
          if (timeoutId) clearTimeout(timeoutId);
        };

        link.addEventListener('mouseenter', handleMouseEnter);
        link.addEventListener('mouseleave', handleMouseLeave);
        
        cleanup.push(() => {
          link.removeEventListener('mouseenter', handleMouseEnter);
          link.removeEventListener('mouseleave', handleMouseLeave);
          if (timeoutId) clearTimeout(timeoutId);
        });
      });
    } else if (config.timing === 'idle') {
      // Prefetch when browser is idle
      if ('requestIdleCallback' in window) {
        const idleId = requestIdleCallback(() => {
          prefetchResource(config.resource, config.method);
        });
        cleanup.push(() => cancelIdleCallback(idleId));
      }
    } else if (config.timing === 'eager') {
      // Preload immediately
      prefetchResource(config.resource, config.method);
    }
  });

  // Cleanup function
  return () => {
    cleanup.forEach(fn => fn());
  };
}

/**
 * Prefetch/preload a resource
 */
function prefetchResource(resource: string, method: string): void {
  // Check if already prefetched
  const existing = document.querySelector(`link[href="${resource}"]`);
  if (existing) {
    return;
  }

  const link = document.createElement('link');
  link.rel = method as any;
  link.href = resource;
  
  if (method === 'preload') {
    if (resource.endsWith('.woff2') || resource.endsWith('.woff')) {
      link.as = 'font';
      link.crossOrigin = 'anonymous';
    } else if (resource.endsWith('.js')) {
      link.as = 'script';
    } else if (resource.endsWith('.css')) {
      link.as = 'style';
    }
  }

  document.head.appendChild(link);
}
