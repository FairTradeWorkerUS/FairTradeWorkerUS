// Enterprise CRM - Async Iterator
// v2.2.0-400K-CRUISE-CONTROL
// Utilities for async iteration and pagination

export interface AsyncIterableResult<T> {
  items: T[];
  hasMore: boolean;
  nextCursor?: string;
}

export type AsyncIteratorFn<T> = (cursor?: string) => Promise<AsyncIterableResult<T>>;

/**
 * Async Iterator
 * Utilities for iterating over async data sources
 */
export class AsyncIterator {
  /**
   * Iterate over async data source
   */
  static async *iterate<T>(
    iteratorFn: AsyncIteratorFn<T>,
    maxItems?: number
  ): AsyncGenerator<T, void, unknown> {
    let cursor: string | undefined = undefined;
    let totalItems = 0;

    while (true) {
      const result = await iteratorFn(cursor);

      for (const item of result.items) {
        yield item;
        totalItems++;

        if (maxItems && totalItems >= maxItems) {
          return;
        }
      }

      if (!result.hasMore || !result.nextCursor) {
        break;
      }

      cursor = result.nextCursor;
    }
  }

  /**
   * Collect all items from async iterator
   */
  static async collect<T>(
    iteratorFn: AsyncIteratorFn<T>,
    maxItems?: number
  ): Promise<T[]> {
    const items: T[] = [];

    for await (const item of this.iterate(iteratorFn, maxItems)) {
      items.push(item);
    }

    return items;
  }

  /**
   * Map over async iterator
   */
  static async *map<T, R>(
    iteratorFn: AsyncIteratorFn<T>,
    mapper: (item: T) => R | Promise<R>
  ): AsyncGenerator<R, void, unknown> {
    for await (const item of this.iterate(iteratorFn)) {
      yield await mapper(item);
    }
  }

  /**
   * Filter async iterator
   */
  static async *filter<T>(
    iteratorFn: AsyncIteratorFn<T>,
    predicate: (item: T) => boolean | Promise<boolean>
  ): AsyncGenerator<T, void, unknown> {
    for await (const item of this.iterate(iteratorFn)) {
      if (await predicate(item)) {
        yield item;
      }
    }
  }

  /**
   * Batch items from async iterator
   */
  static async *batch<T>(
    iteratorFn: AsyncIteratorFn<T>,
    batchSize: number
  ): AsyncGenerator<T[], void, unknown> {
    let batch: T[] = [];

    for await (const item of this.iterate(iteratorFn)) {
      batch.push(item);

      if (batch.length >= batchSize) {
        yield batch;
        batch = [];
      }
    }

    if (batch.length > 0) {
      yield batch;
    }
  }
}
