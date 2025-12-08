// Enterprise CRM - Paginator
// v2.2.0-400K-CRUISE-CONTROL
// Consistent pagination across all list endpoints

export interface PaginationOptions {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * Paginator
 * Handles pagination logic
 */
export class Paginator {
  /**
   * Paginate array
   */
  paginate<T>(
    items: T[],
    options: PaginationOptions
  ): PaginatedResult<T> {
    const { page, pageSize, sortBy, sortOrder = 'asc' } = options;

    // Sort if needed
    let sortedItems = [...items];
    if (sortBy) {
      sortedItems.sort((a, b) => {
        const aVal = (a as any)[sortBy];
        const bVal = (b as any)[sortBy];

        if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    // Calculate pagination
    const totalItems = sortedItems.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = sortedItems.slice(startIndex, endIndex);

    return {
      data: paginatedData,
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages,
        hasNext: page < totalPages,
        hasPrevious: page > 1,
      },
    };
  }

  /**
   * Validate pagination options
   */
  validateOptions(options: Partial<PaginationOptions>): PaginationOptions {
    return {
      page: Math.max(1, options.page || 1),
      pageSize: Math.max(1, Math.min(100, options.pageSize || 20)),
      sortBy: options.sortBy,
      sortOrder: options.sortOrder || 'asc',
    };
  }
}
