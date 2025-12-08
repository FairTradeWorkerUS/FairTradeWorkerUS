// Tests - Unit: UUID Generator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { UUIDGenerator } from '@/lib/uuid/uuid-generator';

describe('UUID Generator', () => {
  const generator = new UUIDGenerator();

  it('should generate UUID v4', () => {
    const uuid = generator.v4();

    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('should generate unique UUIDs', () => {
    const uuid1 = generator.v4();
    const uuid2 = generator.v4();

    expect(uuid1).not.toBe(uuid2);
  });

  it('should generate short IDs', () => {
    const id = generator.shortId();

    expect(id).toHaveLength(8);
    expect(id).toMatch(/^[0-9a-zA-Z]{8}$/);
  });

  it('should generate numeric IDs', () => {
    const id = generator.numericId(10);

    expect(id).toHaveLength(10);
    expect(id).toMatch(/^\d{10}$/);
  });

  it('should generate UUID v5', () => {
    const uuid = generator.v5('test-name', 'test-namespace');

    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
