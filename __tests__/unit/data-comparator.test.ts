// Tests - Unit: Data Comparator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { DataComparator } from '@/lib/comparison/data-comparator';

describe('Data Comparator', () => {
  const comparator = new DataComparator();

  it('should detect no changes', () => {
    const oldEntity = { id: '1', name: 'Test' };
    const newEntity = { id: '1', name: 'Test' };

    const diff = comparator.compare(oldEntity, newEntity);
    expect(diff.hasChanges).toBe(false);
    expect(Object.keys(diff.changes)).toHaveLength(0);
  });

  it('should detect field changes', () => {
    const oldEntity = { id: '1', name: 'Old Name' };
    const newEntity = { id: '1', name: 'New Name' };

    const diff = comparator.compare(oldEntity, newEntity);
    expect(diff.hasChanges).toBe(true);
    expect(diff.changes.name).toEqual({ old: 'Old Name', new: 'New Name' });
  });

  it('should detect new fields', () => {
    const oldEntity = { id: '1' };
    const newEntity = { id: '1', name: 'New Field' };

    const diff = comparator.compare(oldEntity, newEntity);
    expect(diff.hasChanges).toBe(true);
    expect(diff.changes.name).toEqual({ old: undefined, new: 'New Field' });
  });

  it('should detect removed fields', () => {
    const oldEntity = { id: '1', name: 'Test' };
    const newEntity = { id: '1' };

    const diff = comparator.compare(oldEntity, newEntity);
    expect(diff.hasChanges).toBe(true);
    expect(diff.changes.name).toEqual({ old: 'Test', new: undefined });
  });

  it('should get changed fields', () => {
    const oldEntity = { id: '1', name: 'Old', status: 'active' };
    const newEntity = { id: '1', name: 'New', status: 'inactive' };

    const diff = comparator.compare(oldEntity, newEntity);
    const changedFields = comparator.getChangedFields(diff);

    expect(changedFields).toContain('name');
    expect(changedFields).toContain('status');
    expect(changedFields).not.toContain('id');
  });
});
