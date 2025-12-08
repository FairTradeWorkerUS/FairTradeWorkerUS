// Tests - Integration: Data Export
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { DataExporter } from '@/lib/export/data-exporter';

describe('Data Export Integration', () => {
  const exporter = new DataExporter();

  it('should export to CSV', async () => {
    const entities = [
      { id: '1', name: 'Test 1', value: 100 },
      { id: '2', name: 'Test 2', value: 200 },
    ];

    const csv = await exporter.export(entities, 'CSV', {
      headers: ['id', 'name', 'value'],
    });

    expect(typeof csv).toBe('string');
    expect(csv).toContain('id,name,value');
    expect(csv).toContain('Test 1');
  });

  it('should export to JSON', async () => {
    const entities = [
      { id: '1', name: 'Test' },
    ];

    const json = await exporter.export(entities, 'JSON');
    const parsed = JSON.parse(json as string);

    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed[0].id).toBe('1');
  });

  it('should export to XML', async () => {
    const entities = [
      { id: '1', name: 'Test' },
    ];

    const xml = await exporter.export(entities, 'XML', {
      rootElement: 'entities',
    });

    expect(typeof xml).toBe('string');
    expect(xml).toContain('<?xml');
    expect(xml).toContain('<entities>');
  });
});
