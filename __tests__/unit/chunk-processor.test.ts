// Tests - Unit: Chunk Processor
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { ChunkProcessor } from '@/lib/chunk/chunk-processor';

describe('Chunk Processor', () => {
  it('should process items in chunks', async () => {
    const items = Array.from({ length: 10 }, (_, i) => i);
    const processor = async (chunk: number[]) => chunk.map(x => x * 2);

    const results = await ChunkProcessor.process(items, processor, {
      size: 3,
      concurrency: 2,
    });

    expect(results).toHaveLength(10);
    expect(results[0]).toBe(0);
    expect(results[9]).toBe(18);
  });

  it('should split array into chunks', () => {
    const items = [1, 2, 3, 4, 5, 6, 7];
    const chunks = ChunkProcessor.chunk(items, 3);

    expect(chunks).toHaveLength(3);
    expect(chunks[0]).toEqual([1, 2, 3]);
    expect(chunks[2]).toEqual([7]);
  });

  it('should call progress callback', async () => {
    const items = Array.from({ length: 10 }, (_, i) => i);
    let progressCallCount = 0;

    await ChunkProcessor.process(
      items,
      async (chunk: number[]) => chunk.map(x => x),
      {
        size: 5,
        concurrency: 1,
        onProgress: () => {
          progressCallCount++;
        },
      }
    );

    expect(progressCallCount).toBeGreaterThan(0);
  });
});
