// Performance optimization utilities

// Debounce function for expensive operations
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle function for scroll/resize events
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

// Memoize expensive computations
const memoCache = new Map<string, any>();

export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  keyGenerator?: (...args: Parameters<T>) => string
): T {
  return ((...args: Parameters<T>) => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
    
    if (memoCache.has(key)) {
      return memoCache.get(key);
    }
    
    const result = fn(...args);
    memoCache.set(key, result);
    return result;
  }) as T;
}

// Clear memo cache
export function clearMemoCache() {
  memoCache.clear();
}

// Performance measurement utility
export function measurePerformance<T>(
  name: string,
  fn: () => T
): T {
  if (typeof performance !== 'undefined' && performance.mark) {
    const startMark = `${name}-start`;
    const endMark = `${name}-end`;
    
    performance.mark(startMark);
    const result = fn();
    performance.mark(endMark);
    
    try {
      performance.measure(name, startMark, endMark);
      const measure = performance.getEntriesByName(name)[0];
      if (measure.duration > 1) {
        console.warn(`Performance warning: ${name} took ${measure.duration.toFixed(2)}ms`);
      }
    } catch (e) {
      // Measure might fail if marks don't exist
    }
    
    return result;
  }
  
  return fn();
}

// Request idle callback wrapper
export function requestIdleCallback(callback: () => void, options?: { timeout?: number }) {
  if ('requestIdleCallback' in window) {
    return window.requestIdleCallback(callback, options);
  } else {
    // Fallback for browsers without requestIdleCallback
    return setTimeout(callback, options?.timeout || 1);
  }
}

// Batch DOM updates
let rafScheduled = false;
const batchedUpdates: Array<() => void> = [];

export function batchUpdate(update: () => void) {
  batchedUpdates.push(update);
  
  if (!rafScheduled) {
    rafScheduled = true;
    requestAnimationFrame(() => {
      batchedUpdates.forEach(update => update());
      batchedUpdates.length = 0;
      rafScheduled = false;
    });
  }
}

// Image lazy loading helper
export function createIntersectionObserver(
  callback: (entries: IntersectionObserverEntry[]) => void,
  options?: IntersectionObserverInit
): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') {
    return null;
  }
  
  return new IntersectionObserver(callback, {
    rootMargin: '50px',
    threshold: 0.01,
    ...options,
  });
}

// Preload critical resources
export function preloadResource(href: string, as: 'script' | 'style' | 'image' | 'font' | 'fetch') {
  if (document.querySelector(`link[rel="preload"][href="${href}"]`)) {
    return; // Already preloaded
  }
  
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = href;
  link.as = as;
  if (as === 'font') {
    link.crossOrigin = 'anonymous';
  }
  document.head.appendChild(link);
}

// Prefetch next route
export function prefetchRoute(href: string) {
  if (document.querySelector(`link[rel="prefetch"][href="${href}"]`)) {
    return; // Already prefetched
  }
  
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = href;
  document.head.appendChild(link);
}

// Service Worker registration for caching
export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });
      return registration;
    } catch (error) {
      console.warn('Service Worker registration failed:', error);
      return null;
    }
  }
  return null;
}

