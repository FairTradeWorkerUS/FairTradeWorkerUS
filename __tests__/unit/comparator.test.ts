// Tests - Unit: Comparator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { Comparator } from '@/lib/comparison/comparator';

describe('Comparator', () => {
  it('should compare numbers', () => {
    expect(Comparator.compareNumbers(1, 2)).toBe(-1);
    expect(Comparator.compareNumbers(2, 1)).toBe(1);
    expect(Comparator.compareNumbers(1, 1)).toBe(0);
  });

  it('should compare strings', () => {
    expect(Comparator.compareStrings('a', 'b')).toBe(-1);
    expect(Comparator.compareStrings('b', 'a')).toBe(1);
    expect(Comparator.compareStrings('a', 'a')).toBe(0);
  });

  it('should compare strings case-insensitively', () => {
    expect(Comparator.compareStringsIgnoreCase('A', 'b')).toBe(-1);
    expect(Comparator.compareStringsIgnoreCase('B', 'a')).toBe(1);
  });

  it('should compare dates', () => {
    const date1 = new Date('2024-01-01');
    const date2 = new Date('2024-01-02');

    expect(Comparator.compareDates(date1, date2)).toBe(-1);
    expect(Comparator.compareDates(date2, date1)).toBe(1);
  });

  it('should compare by key', () => {
    const items = [
      { name: 'Bob', age: 30 },
      { name: 'Alice', age: 25 },
    ];

    items.sort(Comparator.compareBy('name'));
    expect(items[0].name).toBe('Alice');
  });

  it('should compare by multiple keys', () => {
    const items = [
      { category: 'A', priority: 2 },
      { category: 'A', priority: 1 },
    ];

    items.sort(Comparator.compareByMultiple([
      { key: 'category' },
      { key: 'priority' },
    ]));

    expect(items[0].priority).toBe(1);
  });
});
