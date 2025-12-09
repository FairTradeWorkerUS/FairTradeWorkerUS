// Enterprise CRM - Batch Processor
// v2.2.0-400K-CRUISE-CONTROL
// Process items in batches

export interface BatchOptions {
  batchSize?: number;
  delay?: number;
  concurrency?: number;
}

export type BatchProcessorFn<T, R> = (items: T[]) => Promise<R[]>;

/**
 * Batch Processor
 * Process items in batches with concurrency control
 */
export class BatchProcessor {
  /**
   * Process items in batches
   */
  static async processBatches<T, R>(
    items: T[],
    processor: BatchProcessorFn<T, R>,
    options: BatchOptions = {}
  ): Promise<R[]> {
    const {
      batchSize = 100,
      delay = 0,
      concurrency = 1,
    } = options;

    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }

    const results: R[] = [];

    // Process batches with concurrency control
    for (let i = 0; i < batches.length; i += concurrency) {
      const concurrentBatches = batches.slice(i, i + concurrency);
      const batchResults = await Promise.all(
        concurrentBatches.map(batch => processor(batch))
      );

      for (const batchResult of batchResults) {
        results.push(...batchResult);
      }

      if (delay > 0 && i + concurrency < batches.length) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    return results;
  }

  /**
   * Process items with batching and error handling
   */
  static async processWithRetry<T, R>(
    items: T[],
    processor: BatchProcessorFn<T, R>,
    options: BatchOptions & { maxRetries?: number } = {}
  ): Promise<{ successes: R[]; failures: Array<{ item: T; error: any }> }> {
    const { maxRetries = 3, ...batchOptions } = options;
    const successes: R[] = [];
    const failures: Array<{ item: T; error: any }> = [];

    const batches: T[][] = [];
    const batchSize = batchOptions.batchSize || 100;
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }

    for (const batch of batches) {
      let attempts = 0;
      let batchResults: R[] = [];
      let success = false;

      while (attempts < maxRetries && !success) {
        try {
          batchResults = await processor(batch);
          success = true;
          successes.push(...batchResults);
        } catch (error: any) {
          attempts++;
          if (attempts >= maxRetries) {
            for (const item of batch) {
              failures.push({ item, error });
            }
          }
        }
      }
    }

    return { successes, failures };
  }
}
