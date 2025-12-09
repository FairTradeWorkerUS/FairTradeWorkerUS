// Tests - Unit: Diff Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { DiffUtils } from '@/lib/diff/diff-utils';

describe('Diff Utils', () => {
  it('should detect added fields', () => {
    const oldObj = { a: 1 };
    const newObj = { a: 1, b: 2 };

    const diffs = DiffUtils.diff(oldObj, newObj);
    const added = diffs.find(d => d.type === 'added');

    expect(added).toBeDefined();
    expect(added?.path).toBe('b');
    expect(added?.newValue).toBe(2);
  });

  it('should detect removed fields', () => {
    const oldObj = { a: 1, b: 2 };
    const newObj = { a: 1 };

    const diffs = DiffUtils.diff(oldObj, newObj);
    const removed = diffs.find(d => d.type === 'removed');

    expect(removed).toBeDefined();
    expect(removed?.path).toBe('b');
    expect(removed?.oldValue).toBe(2);
  });

  it('should detect modified fields', () => {
    const oldObj = { a: 1 };
    const newObj = { a: 2 };

    const diffs = DiffUtils.diff(oldObj, newObj);
    const modified = diffs.find(d => d.type === 'modified');

    expect(modified).toBeDefined();
    expect(modified?.path).toBe('a');
    expect(modified?.oldValue).toBe(1);
    expect(modified?.newValue).toBe(2);
  });

  it('should generate patch from diff', () => {
    const oldObj = { a: 1, b: 2 };
    const newObj = { a: 2, b: 2, c: 3 };

    const diffs = DiffUtils.diff(oldObj, newObj);
    const patch = DiffUtils.generatePatch(diffs);

    expect(patch.a).toBe(2);
    expect(patch.c).toBe(3);
  });
});
