// Tests - Unit: Batch Processor
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { BatchProcessor } from '@/lib/batch/batch-processor';

describe('Batch Processor', () => {
  it('should process items in batches', async () => {
    const items = Array.from({ length: 250 }, (_, i) => i);
    const processor = async (batch: number[]) => batch.map(x => x * 2);

    const results = await BatchProcessor.processBatches(items, processor, {
      batchSize: 50,
    });

    expect(results).toHaveLength(250);
    expect(results[0]).toBe(0);
    expect(results[249]).toBe(498);
  });

  it('should handle errors with retry', async () => {
    const items = [1, 2, 3, 4, 5];
    let attempts = 0;

    const processor = async (batch: number[]) => {
      attempts++;
      if (attempts < 2) {
        throw new Error('Failed');
      }
      return batch.map(x => x * 2);
    };

    const { successes, failures } = await BatchProcessor.processWithRetry(
      items,
      processor,
      { batchSize: 5, maxRetries: 3 }
    );

    expect(successes).toHaveLength(5);
    expect(failures).toHaveLength(0);
    expect(attempts).toBe(2);
  });
});
