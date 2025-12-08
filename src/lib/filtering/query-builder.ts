// Enterprise CRM - Query Builder
// v2.2.0-400K-CRUISE-CONTROL
// Build database queries from filter objects

export type FilterOperator = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'like' | 'between';

export interface Filter {
  field: string;
  operator: FilterOperator;
  value: any;
}

/**
 * Query Builder
 * Builds database queries from filter objects
 */
export class QueryBuilder {
  /**
   * Build WHERE clause from filters
   */
  buildWhereClause(filters: Filter[]): { sql: string; params: any[] } {
    if (filters.length === 0) {
      return { sql: '', params: [] };
    }

    const conditions: string[] = [];
    const params: any[] = [];

    for (const filter of filters) {
      const condition = this.buildCondition(filter, params);
      conditions.push(condition);
    }

    return {
      sql: `WHERE ${conditions.join(' AND ')}`,
      params,
    };
  }

  /**
   * Build single condition
   */
  private buildCondition(filter: Filter, params: any[]): string {
    const { field, operator, value } = filter;
    const paramIndex = params.length;

    switch (operator) {
      case 'eq':
        params.push(value);
        return `${field} = $${paramIndex + 1}`;
      case 'ne':
        params.push(value);
        return `${field} != $${paramIndex + 1}`;
      case 'gt':
        params.push(value);
        return `${field} > $${paramIndex + 1}`;
      case 'gte':
        params.push(value);
        return `${field} >= $${paramIndex + 1}`;
      case 'lt':
        params.push(value);
        return `${field} < $${paramIndex + 1}`;
      case 'lte':
        params.push(value);
        return `${field} <= $${paramIndex + 1}`;
      case 'in':
        if (!Array.isArray(value)) {
          throw new Error('IN operator requires array value');
        }
        const placeholders = value.map((_, i) => `$${paramIndex + i + 1}`).join(', ');
        params.push(...value);
        return `${field} IN (${placeholders})`;
      case 'like':
        params.push(`%${value}%`);
        return `${field} LIKE $${paramIndex + 1}`;
      case 'between':
        if (!Array.isArray(value) || value.length !== 2) {
          throw new Error('BETWEEN operator requires array of 2 values');
        }
        params.push(value[0], value[1]);
        return `${field} BETWEEN $${paramIndex + 1} AND $${paramIndex + 2}`;
      default:
        throw new Error(`Unsupported operator: ${operator}`);
    }
  }
}
