// Tests - Unit: CSV Parser
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { CSVParser } from '@/lib/parsing/csv-parser';

describe('CSV Parser', () => {
  const parser = new CSVParser();

  it('should parse simple CSV', () => {
    const csv = 'name,age,city\nJohn,30,NYC\nJane,25,LA';

    const result = parser.parse(csv, { headers: true });

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ name: 'John', age: '30', city: 'NYC' });
    expect(result[1]).toEqual({ name: 'Jane', age: '25', city: 'LA' });
  });

  it('should handle quoted fields', () => {
    const csv = 'name,description\nJohn,"Hello, World"\nJane,"Say ""Hi"""';

    const result = parser.parse(csv, { headers: true });

    expect(result[0].description).toBe('Hello, World');
    expect(result[1].description).toBe('Say "Hi"');
  });

  it('should parse without headers', () => {
    const csv = 'John,30\nJane,25';

    const result = parser.parse(csv, { headers: false });

    expect(result[0]).toEqual({ column1: 'John', column2: '30' });
    expect(result[1]).toEqual({ column1: 'Jane', column2: '25' });
  });

  it('should skip empty lines', () => {
    const csv = 'name,age\nJohn,30\n\nJane,25';

    const result = parser.parse(csv, { headers: true, skipEmptyLines: true });

    expect(result).toHaveLength(2);
  });
});
