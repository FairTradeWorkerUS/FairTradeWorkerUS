// Tests - Unit: Config Validator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { ConfigValidator } from '@/lib/config/config-validator';

describe('Config Validator', () => {
  const schema = {
    port: {
      type: 'number' as const,
      required: true,
      min: 1,
      max: 65535,
    },
    host: {
      type: 'string' as const,
      required: true,
      pattern: /^[a-zA-Z0-9.-]+$/,
    },
    debug: {
      type: 'boolean' as const,
      default: false,
    },
  };

  it('should validate correct config', () => {
    const config = { port: 3000, host: 'localhost' };
    const result = ConfigValidator.validate(config, schema);

    expect(result.valid).toBe(true);
    expect(result.errors.length).toBe(0);
    expect(result.config.port).toBe(3000);
  });

  it('should detect missing required fields', () => {
    const config = { port: 3000 };
    const result = ConfigValidator.validate(config, schema);

    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.key === 'host')).toBe(true);
  });

  it('should apply defaults', () => {
    const config = { port: 3000, host: 'localhost' };
    const result = ConfigValidator.validate(config, schema);

    expect(result.config.debug).toBe(false);
  });

  it('should validate number range', () => {
    const config = { port: 70000, host: 'localhost' };
    const result = ConfigValidator.validate(config, schema);

    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.key === 'port')).toBe(true);
  });

  it('should validate pattern', () => {
    const config = { port: 3000, host: 'localhost!' };
    const result = ConfigValidator.validate(config, schema);

    expect(result.valid).toBe(false);
  });
});
