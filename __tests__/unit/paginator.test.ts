// Tests - Unit: Paginator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { Paginator } from '@/lib/pagination/paginator';

describe('Paginator', () => {
  const paginator = new Paginator();

  it('should paginate items', () => {
    const items = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));

    const result = paginator.paginate(items, { page: 1, pageSize: 10 });

    expect(result.data).toHaveLength(10);
    expect(result.pagination.totalItems).toBe(100);
    expect(result.pagination.totalPages).toBe(10);
    expect(result.pagination.hasNext).toBe(true);
    expect(result.pagination.hasPrevious).toBe(false);
  });

  it('should handle last page', () => {
    const items = Array.from({ length: 100 }, (_, i) => ({ id: i + 1 }));

    const result = paginator.paginate(items, { page: 10, pageSize: 10 });

    expect(result.data).toHaveLength(10);
    expect(result.pagination.hasNext).toBe(false);
    expect(result.pagination.hasPrevious).toBe(true);
  });

  it('should sort items', () => {
    const items = [
      { id: 3, name: 'C' },
      { id: 1, name: 'A' },
      { id: 2, name: 'B' },
    ];

    const result = paginator.paginate(items, {
      page: 1,
      pageSize: 10,
      sortBy: 'name',
      sortOrder: 'asc',
    });

    expect(result.data[0].name).toBe('A');
    expect(result.data[1].name).toBe('B');
    expect(result.data[2].name).toBe('C');
  });

  it('should validate options', () => {
    const options = paginator.validateOptions({
      page: 0,
      pageSize: 200,
    });

    expect(options.page).toBe(1); // Minimum 1
    expect(options.pageSize).toBe(100); // Maximum 100
  });
});
