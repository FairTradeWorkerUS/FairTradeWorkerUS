// Tests - Unit: Object Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { ObjectUtils } from '@/lib/object/object-utils';

describe('Object Utils', () => {
  it('should pick properties', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const picked = ObjectUtils.pick(obj, ['a', 'c']);

    expect(picked).toEqual({ a: 1, c: 3 });
  });

  it('should omit properties', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const omitted = ObjectUtils.omit(obj, ['b']);

    expect(omitted).toEqual({ a: 1, c: 3 });
  });

  it('should deep merge objects', () => {
    const target = { a: 1, b: { c: 2 } };
    const source = { b: { d: 3 }, e: 4 };
    const merged = ObjectUtils.merge(target, source);

    expect(merged).toEqual({ a: 1, b: { c: 2, d: 3 }, e: 4 });
  });

  it('should get nested value', () => {
    const obj = { a: { b: { c: 1 } } };
    expect(ObjectUtils.get(obj, 'a.b.c')).toBe(1);
    expect(ObjectUtils.get(obj, 'a.b.d', 'default')).toBe('default');
  });

  it('should set nested value', () => {
    const obj: Record<string, any> = {};
    ObjectUtils.set(obj, 'a.b.c', 1);

    expect(obj.a.b.c).toBe(1);
  });

  it('should check deep equality', () => {
    const a = { a: 1, b: { c: 2 } };
    const b = { a: 1, b: { c: 2 } };
    const c = { a: 1, b: { c: 3 } };

    expect(ObjectUtils.deepEqual(a, b)).toBe(true);
    expect(ObjectUtils.deepEqual(a, c)).toBe(false);
  });
});
