// Enterprise CRM - Debouncer
// v2.2.0-400K-CRUISE-CONTROL
// Debounce and throttle utilities

export interface DebounceOptions {
  delay: number;
  leading?: boolean;
  trailing?: boolean;
}

/**
 * Debouncer
 * Debounce and throttle function calls
 */
export class Debouncer {
  /**
   * Debounce function
   */
  debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        func(...args);
        timeoutId = null;
      }, delay);
    };
  }

  /**
   * Throttle function
   */
  throttle<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let lastCall = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
      const now = Date.now();
      const timeSinceLastCall = now - lastCall;

      if (timeSinceLastCall >= delay) {
        lastCall = now;
        func(...args);
      } else {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
          lastCall = Date.now();
          func(...args);
          timeoutId = null;
        }, delay - timeSinceLastCall);
      }
    };
  }

  /**
   * Debounce with leading edge
   */
  debounceLeading<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let canCall = true;

    return (...args: Parameters<T>) => {
      if (canCall) {
        func(...args);
        canCall = false;
      }

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        canCall = true;
        timeoutId = null;
      }, delay);
    };
  }
}
