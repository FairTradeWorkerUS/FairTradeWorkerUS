// Tests - Unit: Hash Generator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { HashGenerator } from '@/lib/hash/hash-generator';

describe('Hash Generator', () => {
  it('should generate simple hash', () => {
    const hash1 = HashGenerator.simpleHash('test');
    const hash2 = HashGenerator.simpleHash('test');
    expect(hash1).toBe(hash2);

    const hash3 = HashGenerator.simpleHash('different');
    expect(hash1).not.toBe(hash3);
  });

  it('should generate consistent hash for load balancing', () => {
    const key = 'test-key';
    const buckets = 10;
    const hash1 = HashGenerator.consistentHash(key, buckets);
    const hash2 = HashGenerator.consistentHash(key, buckets);

    expect(hash1).toBe(hash2);
    expect(hash1).toBeGreaterThanOrEqual(0);
    expect(hash1).toBeLessThan(buckets);
  });

  it('should generate object hash', () => {
    const obj = { name: 'test', value: 123 };
    const hash1 = HashGenerator.objectHash(obj);
    const hash2 = HashGenerator.objectHash(obj);
    expect(hash1).toBe(hash2);
  });

  it('should generate random hash', () => {
    const hash1 = HashGenerator.randomHash(16);
    const hash2 = HashGenerator.randomHash(16);

    expect(hash1).toHaveLength(16);
    expect(hash2).toHaveLength(16);
    // Very unlikely to be the same
    expect(hash1).not.toBe(hash2);
  });

  it('should generate SHA-256 hash', async () => {
    const hash = await HashGenerator.sha256('test');
    expect(hash).toHaveLength(64); // SHA-256 produces 64 hex characters
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });
});
