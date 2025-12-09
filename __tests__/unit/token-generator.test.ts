// Tests - Unit: Token Generator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { TokenGenerator } from '@/lib/token/token-generator';

describe('Token Generator', () => {
  it('should generate random token', () => {
    const token = TokenGenerator.random({ length: 16 });
    expect(token).toHaveLength(16);
  });

  it('should generate alphanumeric token', () => {
    const token = TokenGenerator.alphanumeric(20);
    expect(token).toHaveLength(20);
    expect(token).toMatch(/^[A-Z0-9]+$/);
  });

  it('should generate numeric token', () => {
    const token = TokenGenerator.numeric(6);
    expect(token).toHaveLength(6);
    expect(token).toMatch(/^\d+$/);
  });

  it('should generate hex token', () => {
    const token = TokenGenerator.hex(16);
    expect(token).toHaveLength(16);
    expect(token).toMatch(/^[0-9a-f]+$/);
  });

  it('should generate UUID', () => {
    const uuid = TokenGenerator.uuid();
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('should generate short ID', () => {
    const id = TokenGenerator.shortId();
    expect(id.length).toBeGreaterThan(0);
    expect(id.length).toBeLessThan(10);
  });

  it('should generate API key with prefix', () => {
    const key = TokenGenerator.apiKey('test');
    expect(key).toMatch(/^test_/);
    expect(key.length).toBeGreaterThan(36);
  });

  it('should generate session token', () => {
    const token = TokenGenerator.sessionToken();
    expect(token).toHaveLength(64);
  });
});
