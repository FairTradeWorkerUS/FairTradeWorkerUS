// Tests - Unit: Collection Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { CollectionUtils } from '@/lib/collection/collection-utils';

describe('Collection Utils', () => {
  const items = [
    { category: 'A', value: 10 },
    { category: 'B', value: 20 },
    { category: 'A', value: 15 },
  ];

  it('should group by key', () => {
    const grouped = CollectionUtils.groupBy(items, item => item.category);
    expect(grouped.A).toHaveLength(2);
    expect(grouped.B).toHaveLength(1);
  });

  it('should partition items', () => {
    const [even, odd] = CollectionUtils.partition([1, 2, 3, 4, 5], n => n % 2 === 0);
    expect(even).toEqual([2, 4]);
    expect(odd).toEqual([1, 3, 5]);
  });

  it('should find max by key', () => {
    const max = CollectionUtils.maxBy(items, item => item.value);
    expect(max?.value).toBe(20);
  });

  it('should find min by key', () => {
    const min = CollectionUtils.minBy(items, item => item.value);
    expect(min?.value).toBe(10);
  });

  it('should count by key', () => {
    const counts = CollectionUtils.countBy(items, item => item.category);
    expect(counts.A).toBe(2);
    expect(counts.B).toBe(1);
  });

  it('should flatten arrays', () => {
    const flattened = CollectionUtils.flatten([[1, 2], [3, 4]]);
    expect(flattened).toEqual([1, 2, 3, 4]);
  });

  it('should get unique items', () => {
    const unique = CollectionUtils.unique([1, 2, 2, 3, 3, 3]);
    expect(unique).toEqual([1, 2, 3]);
  });

  it('should get unique items by key', () => {
    const unique = CollectionUtils.uniqueBy(
      [
        { id: 1, name: 'A' },
        { id: 1, name: 'B' },
        { id: 2, name: 'C' },
      ],
      item => item.id
    );
    expect(unique).toHaveLength(2);
  });
});
