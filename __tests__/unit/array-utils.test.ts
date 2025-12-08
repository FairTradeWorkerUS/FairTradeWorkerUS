// Tests - Unit: Array Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { ArrayUtils } from '@/lib/array/array-utils';

describe('Array Utils', () => {
  it('should chunk array', () => {
    const array = [1, 2, 3, 4, 5, 6];
    const chunks = ArrayUtils.chunk(array, 2);

    expect(chunks).toEqual([[1, 2], [3, 4], [5, 6]]);
  });

  it('should remove duplicates', () => {
    const array = [1, 2, 2, 3, 3, 3];
    const unique = ArrayUtils.unique(array);

    expect(unique).toEqual([1, 2, 3]);
  });

  it('should group by key', () => {
    const array = [
      { category: 'A', value: 1 },
      { category: 'B', value: 2 },
      { category: 'A', value: 3 },
    ];
    const grouped = ArrayUtils.groupBy(array, item => item.category);

    expect(grouped.A).toHaveLength(2);
    expect(grouped.B).toHaveLength(1);
  });

  it('should flatten nested array', () => {
    const array = [1, [2, 3], [4, [5, 6]]];
    const flattened = ArrayUtils.flatten(array);

    expect(flattened).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('should partition array', () => {
    const array = [1, 2, 3, 4, 5];
    const [even, odd] = ArrayUtils.partition(array, n => n % 2 === 0);

    expect(even).toEqual([2, 4]);
    expect(odd).toEqual([1, 3, 5]);
  });
});
