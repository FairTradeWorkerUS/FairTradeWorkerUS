// Tests - Unit: String Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { StringUtils } from '@/lib/string/string-utils';

describe('String Utils', () => {
  it('should capitalize string', () => {
    expect(StringUtils.capitalize('hello')).toBe('Hello');
    expect(StringUtils.capitalize('HELLO')).toBe('Hello');
  });

  it('should convert to camelCase', () => {
    expect(StringUtils.toCamelCase('hello-world')).toBe('helloWorld');
    expect(StringUtils.toCamelCase('hello_world')).toBe('helloWorld');
  });

  it('should convert to kebab-case', () => {
    expect(StringUtils.toKebabCase('HelloWorld')).toBe('hello-world');
    expect(StringUtils.toKebabCase('hello_world')).toBe('hello-world');
  });

  it('should convert to snake_case', () => {
    expect(StringUtils.toSnakeCase('HelloWorld')).toBe('hello_world');
    expect(StringUtils.toSnakeCase('hello-world')).toBe('hello_world');
  });

  it('should truncate string', () => {
    expect(StringUtils.truncate('Hello World', 8)).toBe('Hello...');
    expect(StringUtils.truncate('Hello', 10)).toBe('Hello');
  });

  it('should strip HTML tags', () => {
    expect(StringUtils.stripHtml('<p>Hello</p>')).toBe('Hello');
    expect(StringUtils.stripHtml('<div><span>World</span></div>')).toBe('World');
  });

  it('should escape HTML', () => {
    expect(StringUtils.escapeHtml('<script>alert("xss")</script>')).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });

  it('should generate slug', () => {
    expect(StringUtils.slugify('Hello World!')).toBe('hello-world');
    expect(StringUtils.slugify('Test & Example')).toBe('test-example');
  });

  it('should mask sensitive data', () => {
    expect(StringUtils.mask('1234567890', 2, 2)).toBe('12******90');
    expect(StringUtils.mask('test@example.com', 0, 0)).toBe('****************');
  });
});
