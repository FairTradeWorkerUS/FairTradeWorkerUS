// Tests - Unit: Pattern Matcher
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { PatternMatcher } from '@/lib/pattern/pattern-matcher';

describe('Pattern Matcher', () => {
  it('should match string pattern', () => {
    expect(PatternMatcher.matches('hello world', 'world')).toBe(true);
    expect(PatternMatcher.matches('hello world', 'foo')).toBe(false);
  });

  it('should match regex pattern', () => {
    expect(PatternMatcher.matches('test@example.com', /@/)).toBe(true);
    expect(PatternMatcher.matches('hello', /\d/)).toBe(false);
  });

  it('should match function pattern', () => {
    expect(PatternMatcher.matches(5, (n: number) => n > 0)).toBe(true);
    expect(PatternMatcher.matches(-1, (n: number) => n > 0)).toBe(false);
  });

  it('should find all matches', () => {
    const items = ['apple', 'banana', 'apricot'];
    const matches = PatternMatcher.findAll(items, 'ap');
    expect(matches).toEqual(['apple', 'apricot']);
  });

  it('should find first match', () => {
    const items = [1, 2, 3, 4, 5];
    const match = PatternMatcher.findFirst(items, (n: number) => n > 3);
    expect(match).toBe(4);
  });

  it('should extract matches from string', () => {
    const str = 'The price is $10 and $20';
    const matches = PatternMatcher.extract(str, /\$\d+/g);
    expect(matches).toEqual(['$10', '$20']);
  });

  it('should validate format', () => {
    expect(PatternMatcher.validate('test@example.com', /^[\w.]+@[\w.]+$/)).toBe(true);
    expect(PatternMatcher.validate('invalid', /^[\w.]+@[\w.]+$/)).toBe(false);
  });
});
