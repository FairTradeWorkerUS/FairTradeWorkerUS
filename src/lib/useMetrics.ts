/**
 * Shared metrics hook for accessing event-driven metrics across components
 * This provides a single source of truth for all dashboard metrics
 */

import { useReducer, useEffect, useCallback } from 'react';
import { metricsReducer, initialMetricsState, type BusinessEvent } from './metricsReducer';

let globalMetricsState = initialMetricsState;
let globalDispatch: ((event: BusinessEvent) => void) | null = null;
const subscribers = new Set<() => void>();

/**
 * Hook to access and update metrics from anywhere in the app
 */
export function useMetrics() {
  const [state, dispatch] = useReducer(metricsReducer, globalMetricsState);

  // Update global state when local state changes
  useEffect(() => {
    globalMetricsState = state;
    globalDispatch = dispatch;
    subscribers.forEach((subscriber) => subscriber());
  }, [state, dispatch]);

  // Subscribe to global updates
  useEffect(() => {
    const subscriber = () => {
      // Force re-render when global state changes
      dispatch({ type: 'JOB_POSTED', payload: { jobId: '', estimatedValue: 0 } });
    };
    subscribers.add(subscriber);
    return () => {
      subscribers.delete(subscriber);
    };
  }, []);

  const dispatchEvent = useCallback((event: BusinessEvent) => {
    dispatch(event);
    if (globalDispatch) {
      globalDispatch(event);
    }
  }, []);

  return {
    metrics: state,
    dispatchEvent,
  };
}

/**
 * Get current metrics state (for non-React contexts)
 */
export function getCurrentMetrics() {
  return globalMetricsState;
}

/**
 * Dispatch a business event (for non-React contexts)
 */
export function dispatchBusinessEvent(event: BusinessEvent) {
  if (globalDispatch) {
    globalDispatch(event);
  }
  subscribers.forEach((subscriber) => subscriber());
}

