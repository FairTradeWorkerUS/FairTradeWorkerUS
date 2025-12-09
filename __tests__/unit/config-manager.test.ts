// Tests - Unit: Config Manager
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { ConfigManager } from '@/lib/config/config-manager';

describe('Config Manager', () => {
  let config: ConfigManager;

  beforeEach(() => {
    config = new ConfigManager();
  });

  it('should set and get config values', () => {
    config.set('test', 'value');
    expect(config.get('test')).toBe('value');
  });

  it('should return default value if not found', () => {
    expect(config.get('missing', 'default')).toBe('default');
  });

  it('should handle defaults and overrides', () => {
    config.setDefaults({ a: 1, b: 2 });
    config.setOverrides({ b: 3, c: 4 });

    expect(config.get('a')).toBe(1);
    expect(config.get('b')).toBe(3); // Override takes precedence
    expect(config.get('c')).toBe(4);
  });

  it('should get nested values', () => {
    config.set('nested', { a: { b: { c: 1 } } });
    expect(config.getNested('nested.a.b.c')).toBe(1);
    expect(config.getNested('nested.a.b.d', 'default')).toBe('default');
  });

  it('should check if config exists', () => {
    config.set('exists', true);
    expect(config.has('exists')).toBe(true);
    expect(config.has('missing')).toBe(false);
  });
});
