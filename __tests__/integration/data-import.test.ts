// Tests - Integration: Data Import
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { DataImporter } from '@/lib/import/data-importer';

describe('Data Import Integration', () => {
  const importer = new DataImporter();

  it('should import from CSV', async () => {
    const csv = `id,name,value
1,Test 1,100
2,Test 2,200`;

    const entities = await importer.import(csv, 'CSV');

    expect(entities).toHaveLength(2);
    expect(entities[0]).toEqual({ id: '1', name: 'Test 1', value: '100' });
  });

  it('should import from JSON', async () => {
    const json = JSON.stringify([
      { id: '1', name: 'Test 1' },
      { id: '2', name: 'Test 2' },
    ]);

    const entities = await importer.import(json, 'JSON');

    expect(entities).toHaveLength(2);
    expect(entities[0].name).toBe('Test 1');
  });

  it('should handle CSV with quotes', async () => {
    const csv = `id,name
1,"Test, with comma"
2,"Test with ""quotes"""`;

    const entities = await importer.import(csv, 'CSV');

    expect(entities).toHaveLength(2);
    expect(entities[0].name).toBe('Test, with comma');
    expect(entities[1].name).toBe('Test with "quotes"');
  });
});
