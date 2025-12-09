// Enterprise CRM - Delay Utils
// v2.2.0-400K-CRUISE-CONTROL
// Delay and timing utilities

/**
 * Delay Utils
 * Utility functions for delays and timing
 */
export class DelayUtils {
  /**
   * Sleep for specified milliseconds
   */
  static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Delay execution of function
   */
  static delay<T extends (...args: any[]) => any>(
    fn: T,
    ms: number
  ): (...args: Parameters<T>) => Promise<ReturnType<T>> {
    return async (...args: Parameters<T>) => {
      await this.sleep(ms);
      return fn(...args);
    };
  }

  /**
   * Create debounced function
   */
  static debounce<T extends (...args: any[]) => any>(
    fn: T,
    ms: number,
    immediate: boolean = false
  ): (...args: Parameters<T>) => void {
    let timeoutId: NodeJS.Timeout | null = null;

    return function (this: any, ...args: Parameters<T>) {
      const callNow = immediate && !timeoutId;
      const context = this;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        timeoutId = null;
        if (!immediate) {
          fn.apply(context, args);
        }
      }, ms);

      if (callNow) {
        fn.apply(context, args);
      }
    };
  }

  /**
   * Create throttled function
   */
  static throttle<T extends (...args: any[]) => any>(
    fn: T,
    ms: number
  ): (...args: Parameters<T>) => void {
    let lastCall = 0;
    let timeoutId: NodeJS.Timeout | null = null;

    return function (this: any, ...args: Parameters<T>) {
      const now = Date.now();
      const context = this;

      if (now - lastCall >= ms) {
        lastCall = now;
        fn.apply(context, args);
      } else {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
          lastCall = Date.now();
          timeoutId = null;
          fn.apply(context, args);
        }, ms - (now - lastCall));
      }
    };
  }

  /**
   * Create interval that can be cleared
   */
  static interval(
    fn: () => void,
    ms: number
  ): { clear: () => void } {
    const intervalId = setInterval(fn, ms);

    return {
      clear: () => {
        clearInterval(intervalId);
      },
    };
  }

  /**
   * Create timeout that can be cleared
   */
  static timeout(
    fn: () => void,
    ms: number
  ): { clear: () => void } {
    const timeoutId = setTimeout(fn, ms);

    return {
      clear: () => {
        clearTimeout(timeoutId);
      },
    };
  }
}
