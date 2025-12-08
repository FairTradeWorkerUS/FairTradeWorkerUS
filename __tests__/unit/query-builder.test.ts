// Tests - Unit: Query Builder
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { QueryBuilder } from '@/lib/filtering/query-builder';

describe('Query Builder', () => {
  const builder = new QueryBuilder();

  it('should build WHERE clause with equals', () => {
    const filters = [
      { field: 'status', operator: 'eq' as const, value: 'active' },
    ];

    const { sql, params } = builder.buildWhereClause(filters);

    expect(sql).toContain('status = $1');
    expect(params).toEqual(['active']);
  });

  it('should build WHERE clause with multiple conditions', () => {
    const filters = [
      { field: 'status', operator: 'eq' as const, value: 'active' },
      { field: 'amount', operator: 'gt' as const, value: 100 },
    ];

    const { sql, params } = builder.buildWhereClause(filters);

    expect(sql).toContain('status = $1');
    expect(sql).toContain('amount > $2');
    expect(params).toHaveLength(2);
  });

  it('should build IN clause', () => {
    const filters = [
      { field: 'id', operator: 'in' as const, value: [1, 2, 3] },
    ];

    const { sql, params } = builder.buildWhereClause(filters);

    expect(sql).toContain('IN ($1, $2, $3)');
    expect(params).toEqual([1, 2, 3]);
  });

  it('should build LIKE clause', () => {
    const filters = [
      { field: 'name', operator: 'like' as const, value: 'test' },
    ];

    const { sql, params } = builder.buildWhereClause(filters);

    expect(sql).toContain('LIKE $1');
    expect(params[0]).toContain('%test%');
  });

  it('should build BETWEEN clause', () => {
    const filters = [
      { field: 'amount', operator: 'between' as const, value: [100, 200] },
    ];

    const { sql, params } = builder.buildWhereClause(filters);

    expect(sql).toContain('BETWEEN $1 AND $2');
    expect(params).toEqual([100, 200]);
  });
});
