// Enterprise CRM - Search Index
// v2.2.0-400K-CRUISE-CONTROL
// Full-text search index for entities

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || '',
  process.env.VITE_SUPABASE_ANON_KEY || ''
);

/**
 * Search Index
 * Provides full-text search across entities
 */
export class SearchIndex {
  /**
   * Index entity
   */
  async indexEntity(
    entityType: string,
    entityId: string,
    data: Record<string, any>
  ): Promise<void> {
    // Extract searchable text
    const searchableText = this.extractSearchableText(data);

    // Store in search index
    await supabase.from('search_index').upsert({
      entity_type: entityType,
      entity_id: entityId,
      searchable_text: searchableText,
      metadata: data,
      indexed_at: new Date().toISOString(),
    });
  }

  /**
   * Search entities
   */
  async search(
    query: string,
    entityTypes?: string[],
    limit: number = 20
  ): Promise<SearchResult[]> {
    let searchQuery = supabase
      .from('search_index')
      .select('*')
      .textSearch('searchable_text', query)
      .limit(limit);

    if (entityTypes && entityTypes.length > 0) {
      searchQuery = searchQuery.in('entity_type', entityTypes);
    }

    const { data, error } = await searchQuery;

    if (error || !data) {
      return [];
    }

    return data.map(item => ({
      entityType: item.entity_type,
      entityId: item.entity_id,
      score: item.rank || 0,
      metadata: item.metadata,
    }));
  }

  /**
   * Remove entity from index
   */
  async removeEntity(entityType: string, entityId: string): Promise<void> {
    await supabase
      .from('search_index')
      .delete()
      .eq('entity_type', entityType)
      .eq('entity_id', entityId);
  }

  /**
   * Extract searchable text from entity data
   */
  private extractSearchableText(data: Record<string, any>): string {
    const textFields: string[] = [];

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string' && value.length > 0) {
        textFields.push(value);
      } else if (typeof value === 'object' && value !== null) {
        textFields.push(this.extractSearchableText(value));
      }
    }

    return textFields.join(' ');
  }
}

export interface SearchResult {
  entityType: string;
  entityId: string;
  score: number;
  metadata: Record<string, any>;
}
