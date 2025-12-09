// Tests - Unit: URL Builder
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { URLBuilder } from '@/lib/url/url-builder';

describe('URL Builder', () => {
  it('should build URL with path', () => {
    const url = URLBuilder.create('https://example.com')
      .path('api')
      .path('users')
      .build();

    expect(url).toBe('https://example.com/api/users');
  });

  it('should build URL with query params', () => {
    const url = URLBuilder.create('https://example.com')
      .path('search')
      .query('q', 'test')
      .query('page', 1)
      .build();

    expect(url).toContain('q=test');
    expect(url).toContain('page=1');
  });

  it('should handle array query params', () => {
    const url = URLBuilder.create('https://example.com')
      .query('tags', ['javascript', 'typescript'])
      .build();

    expect(url).toContain('tags=javascript');
    expect(url).toContain('tags=typescript');
  });

  it('should parse existing URL', () => {
    const builder = URLBuilder.parse('https://example.com/api/users?page=1&limit=10');
    const url = builder.build();

    expect(url).toContain('example.com');
    expect(url).toContain('page=1');
    expect(url).toContain('limit=10');
  });
});
