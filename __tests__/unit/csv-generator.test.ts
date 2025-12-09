// Tests - Unit: CSV Generator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { CSVGenerator } from '@/lib/csv/csv-generator';

describe('CSV Generator', () => {
  it('should generate CSV from objects', () => {
    const data = [
      { name: 'John', age: 30 },
      { name: 'Jane', age: 25 },
    ];

    const csv = CSVGenerator.generate(data);
    expect(csv).toContain('name,age');
    expect(csv).toContain('John,30');
    expect(csv).toContain('Jane,25');
  });

  it('should use custom headers', () => {
    const data = [{ name: 'John', age: 30 }];
    const csv = CSVGenerator.generate(data, {
      headers: ['name', 'age'],
    });

    expect(csv.split('\n')[0]).toBe('name,age');
  });

  it('should escape special characters', () => {
    const data = [
      { name: 'John "Doe"', value: 'Hello, World' },
    ];

    const csv = CSVGenerator.generate(data);
    expect(csv).toContain('"John ""Doe"""');
    expect(csv).toContain('"Hello, World"');
  });

  it('should generate from arrays', () => {
    const data = [
      ['Name', 'Age'],
      ['John', '30'],
      ['Jane', '25'],
    ];

    const csv = CSVGenerator.generateFromArrays(data);
    expect(csv).toContain('Name,Age');
    expect(csv).toContain('John,30');
  });

  it('should handle empty data', () => {
    const csv = CSVGenerator.generate([], { headers: ['col1', 'col2'] });
    expect(csv).toBe('col1,col2');
  });
});
