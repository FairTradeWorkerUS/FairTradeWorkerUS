// Tests - Unit: Sort Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { SortUtils } from '@/lib/sorting/sort-utils';

describe('Sort Utils', () => {
  it('should sort by key', () => {
    const array = [
      { name: 'Charlie', age: 30 },
      { name: 'Alice', age: 25 },
      { name: 'Bob', age: 35 },
    ];

    const sorted = SortUtils.sortBy(array, 'name');
    expect(sorted[0].name).toBe('Alice');
    expect(sorted[2].name).toBe('Charlie');
  });

  it('should sort descending', () => {
    const array = [3, 1, 4, 2];
    const sorted = SortUtils.sortBy(array, x => x, 'desc');
    expect(sorted).toEqual([4, 3, 2, 1]);
  });

  it('should sort by multiple keys', () => {
    const array = [
      { category: 'A', priority: 2 },
      { category: 'B', priority: 1 },
      { category: 'A', priority: 1 },
    ];

    const sorted = SortUtils.sortByMultiple(array, ['category', 'priority']);
    expect(sorted[0].category).toBe('A');
    expect(sorted[0].priority).toBe(1);
  });

  it('should natural sort strings', () => {
    const array = ['item2', 'item10', 'item1'];
    const sorted = SortUtils.naturalSort(array);
    expect(sorted).toEqual(['item1', 'item2', 'item10']);
  });
});
