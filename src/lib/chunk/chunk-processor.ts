// Enterprise CRM - Chunk Processor
// v2.2.0-400K-CRUISE-CONTROL
// Process large datasets in chunks

export interface ChunkOptions {
  size: number;
  concurrency?: number;
  onProgress?: (processed: number, total: number) => void;
}

export type ChunkProcessorFn<T, R> = (chunk: T[]) => Promise<R[]> | R[];

/**
 * Chunk Processor
 * Process large datasets in chunks with concurrency control
 */
export class ChunkProcessor {
  /**
   * Process array in chunks
   */
  static async process<T, R>(
    items: T[],
    processor: ChunkProcessorFn<T, R>,
    options: ChunkOptions
  ): Promise<R[]> {
    const { size, concurrency = 1, onProgress } = options;
    const chunks: T[][] = [];
    const results: R[] = [];

    // Split into chunks
    for (let i = 0; i < items.length; i += size) {
      chunks.push(items.slice(i, i + size));
    }

    // Process chunks with concurrency control
    for (let i = 0; i < chunks.length; i += concurrency) {
      const concurrentChunks = chunks.slice(i, i + concurrency);
      const chunkResults = await Promise.all(
        concurrentChunks.map(chunk => processor(chunk))
      );

      for (const chunkResult of chunkResults) {
        results.push(...chunkResult);
      }

      if (onProgress) {
        onProgress(
          Math.min((i + concurrency) * size, items.length),
          items.length
        );
      }
    }

    return results;
  }

  /**
   * Process chunks sequentially
   */
  static async processSequential<T, R>(
    items: T[],
    processor: ChunkProcessorFn<T, R>,
    chunkSize: number
  ): Promise<R[]> {
    return this.process(items, processor, {
      size: chunkSize,
      concurrency: 1,
    });
  }

  /**
   * Process chunks in parallel
   */
  static async processParallel<T, R>(
    items: T[],
    processor: ChunkProcessorFn<T, R>,
    chunkSize: number,
    concurrency: number = 5
  ): Promise<R[]> {
    return this.process(items, processor, {
      size: chunkSize,
      concurrency,
    });
  }

  /**
   * Split array into chunks
   */
  static chunk<T>(items: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
      chunks.push(items.slice(i, i + size));
    }
    return chunks;
  }
}
