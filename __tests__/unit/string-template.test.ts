// Tests - Unit: String Template
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { StringTemplate } from '@/lib/template/string-template';

describe('String Template', () => {
  it('should replace template variables', () => {
    const result = StringTemplate.replace('Hello {{name}}', { name: 'World' });
    expect(result).toBe('Hello World');
  });

  it('should handle multiple variables', () => {
    const result = StringTemplate.replace('{{greeting}} {{name}}', {
      greeting: 'Hello',
      name: 'World',
    });
    expect(result).toBe('Hello World');
  });

  it('should use default value for missing variables', () => {
    const result = StringTemplate.replace('Hello {{name}}', {}, {
      defaultValue: 'Guest',
    });
    expect(result).toBe('Hello Guest');
  });

  it('should throw error in strict mode', () => {
    expect(() => {
      StringTemplate.replace('Hello {{name}}', {}, { strict: true });
    }).toThrow();
  });

  it('should extract variables', () => {
    const vars = StringTemplate.extractVariables('{{name}} and {{age}}');
    expect(vars).toEqual(['name', 'age']);
  });

  it('should validate template variables', () => {
    const result = StringTemplate.validate('{{name}}', { name: 'John' });
    expect(result.valid).toBe(true);
    expect(result.missing).toHaveLength(0);

    const invalid = StringTemplate.validate('{{name}}', {});
    expect(invalid.valid).toBe(false);
    expect(invalid.missing).toContain('name');
  });

  it('should escape template syntax', () => {
    const escaped = StringTemplate.escape('{{name}}');
    expect(escaped).toBe('\\{\\{name\\}\\}');
  });
});
