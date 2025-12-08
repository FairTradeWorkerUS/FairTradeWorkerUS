// Tests - Unit: Template Engine
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { TemplateEngine } from '@/lib/templating/template-engine';

describe('Template Engine', () => {
  const engine = new TemplateEngine();

  it('should render simple variables', () => {
    const template = 'Hello {{name}}!';
    const context = { name: 'World' };

    const result = engine.render(template, context);

    expect(result).toBe('Hello World!');
  });

  it('should render nested variables', () => {
    const template = '{{user.name}} is {{user.age}} years old';
    const context = { user: { name: 'John', age: 30 } };

    const result = engine.render(template, context);

    expect(result).toBe('John is 30 years old');
  });

  it('should handle if blocks', () => {
    const template = '{{#if active}}Active{{/if}}';
    
    expect(engine.render(template, { active: true })).toBe('Active');
    expect(engine.render(template, { active: false })).toBe('');
  });

  it('should handle each blocks', () => {
    const template = '{{#each items}}{{name}}, {{/each}}';
    const context = {
      items: [
        { name: 'Apple' },
        { name: 'Banana' },
        { name: 'Cherry' },
      ],
    };

    const result = engine.render(template, context);

    expect(result).toBe('Apple, Banana, Cherry, ');
  });

  it('should handle missing variables', () => {
    const template = 'Hello {{name}}!';
    const context = {};

    const result = engine.render(template, context);

    expect(result).toBe('Hello {{name}}!');
  });
});
