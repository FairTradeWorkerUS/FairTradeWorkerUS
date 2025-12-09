// Enterprise CRM - Stream Processor
// v2.2.0-400K-CRUISE-CONTROL
// Stream processing utilities

export interface StreamOptions {
  bufferSize?: number;
  highWaterMark?: number;
}

export type StreamTransformer<T, R> = (chunk: T) => R | Promise<R>;

/**
 * Stream Processor
 * Utilities for processing data streams
 */
export class StreamProcessor {
  /**
   * Transform stream chunks
   */
  static async *transform<T, R>(
    stream: AsyncIterable<T>,
    transformer: StreamTransformer<T, R>
  ): AsyncGenerator<R, void, unknown> {
    for await (const chunk of stream) {
      yield await transformer(chunk);
    }
  }

  /**
   * Batch stream chunks
   */
  static async *batch<T>(
    stream: AsyncIterable<T>,
    batchSize: number
  ): AsyncGenerator<T[], void, unknown> {
    let batch: T[] = [];

    for await (const chunk of stream) {
      batch.push(chunk);

      if (batch.length >= batchSize) {
        yield batch;
        batch = [];
      }
    }

    if (batch.length > 0) {
      yield batch;
    }
  }

  /**
   * Filter stream chunks
   */
  static async *filter<T>(
    stream: AsyncIterable<T>,
    predicate: (chunk: T) => boolean | Promise<boolean>
  ): AsyncGenerator<T, void, unknown> {
    for await (const chunk of stream) {
      if (await predicate(chunk)) {
        yield chunk;
      }
    }
  }

  /**
   * Reduce stream to single value
   */
  static async reduce<T, R>(
    stream: AsyncIterable<T>,
    reducer: (acc: R, chunk: T) => R | Promise<R>,
    initialValue: R
  ): Promise<R> {
    let accumulator = initialValue;

    for await (const chunk of stream) {
      accumulator = await reducer(accumulator, chunk);
    }

    return accumulator;
  }

  /**
   * Collect all chunks into array
   */
  static async collect<T>(stream: AsyncIterable<T>): Promise<T[]> {
    const items: T[] = [];
    for await (const chunk of stream) {
      items.push(chunk);
    }
    return items;
  }

  /**
   * Take first N chunks
   */
  static async *take<T>(
    stream: AsyncIterable<T>,
    count: number
  ): AsyncGenerator<T, void, unknown> {
    let taken = 0;
    for await (const chunk of stream) {
      if (taken >= count) break;
      yield chunk;
      taken++;
    }
  }

  /**
   * Skip first N chunks
   */
  static async *skip<T>(
    stream: AsyncIterable<T>,
    count: number
  ): AsyncGenerator<T, void, unknown> {
    let skipped = 0;
    for await (const chunk of stream) {
      if (skipped < count) {
        skipped++;
        continue;
      }
      yield chunk;
    }
  }
}
