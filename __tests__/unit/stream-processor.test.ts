// Tests - Unit: Stream Processor
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { StreamProcessor } from '@/lib/stream/stream-processor';

async function* asyncArray<T>(items: T[]): AsyncGenerator<T, void, unknown> {
  for (const item of items) {
    yield item;
  }
}

describe('Stream Processor', () => {
  it('should transform stream', async () => {
    const stream = asyncArray([1, 2, 3]);
    const transformed = StreamProcessor.transform(stream, x => x * 2);

    const results: number[] = [];
    for await (const value of transformed) {
      results.push(value);
    }

    expect(results).toEqual([2, 4, 6]);
  });

  it('should batch stream', async () => {
    const stream = asyncArray([1, 2, 3, 4, 5]);
    const batched = StreamProcessor.batch(stream, 2);

    const results: number[][] = [];
    for await (const batch of batched) {
      results.push(batch);
    }

    expect(results).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('should filter stream', async () => {
    const stream = asyncArray([1, 2, 3, 4, 5]);
    const filtered = StreamProcessor.filter(stream, x => x % 2 === 0);

    const results: number[] = [];
    for await (const value of filtered) {
      results.push(value);
    }

    expect(results).toEqual([2, 4]);
  });

  it('should reduce stream', async () => {
    const stream = asyncArray([1, 2, 3, 4, 5]);
    const result = await StreamProcessor.reduce(stream, (acc, x) => acc + x, 0);

    expect(result).toBe(15);
  });

  it('should take first N items', async () => {
    const stream = asyncArray([1, 2, 3, 4, 5]);
    const taken = StreamProcessor.take(stream, 3);

    const results: number[] = [];
    for await (const value of taken) {
      results.push(value);
    }

    expect(results).toEqual([1, 2, 3]);
  });
});
