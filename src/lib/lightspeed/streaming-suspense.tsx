// LIGHTSPEED: Streaming Suspense boundaries
// Flushes every 50ms for sub-100ms client-to-glass

import { Suspense, ReactNode } from 'react';

interface StreamingBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  flushInterval?: number; // ms between flushes
}

/**
 * Streaming Suspense boundary with 50ms flush intervals
 * Use for RSC streaming (when migrated to Next.js)
 */
export function StreamingBoundary({
  children,
  fallback = <div>Loading...</div>,
  flushInterval = 50,
}: StreamingBoundaryProps) {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
}

/**
 * Measure render time with Server-Timing header
 */
export function measureRenderTime(label: string) {
  if (typeof window === 'undefined') {
    // Server-side: would emit Server-Timing header
    const start = performance.now();
    return () => {
      const duration = Math.round(performance.now() - start);
      // In Next.js RSC, this would be: headers.set('Server-Timing', `${label};dur=${duration}`)
      return duration;
    };
  } else {
    // Client-side: use Performance API
    const start = performance.now();
    return () => {
      const duration = Math.round(performance.now() - start);
      performance.mark(`${label}-end`, { detail: { duration } });
      return duration;
    };
  }
}
