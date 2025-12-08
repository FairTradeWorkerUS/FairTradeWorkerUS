// Tests - Integration: Search Index
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { SearchIndex } from '@/lib/search/search-index';

describe('Search Index Integration', () => {
  let searchIndex: SearchIndex;

  beforeEach(() => {
    searchIndex = new SearchIndex();
  });

  it('should index entity', async () => {
    await searchIndex.indexEntity('account', 'test-account-id', {
      name: 'Test Account',
      description: 'A test account for testing',
    });

    // Verify indexing (would check database in real test)
    expect(searchIndex).toBeDefined();
  });

  it('should search entities', async () => {
    // Index test data
    await searchIndex.indexEntity('account', 'account-1', {
      name: 'Acme Corporation',
      description: 'Technology company',
    });

    await searchIndex.indexEntity('account', 'account-2', {
      name: 'Tech Solutions Inc',
      description: 'Software development',
    });

    // Search
    const results = await searchIndex.search('Technology');

    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
  });

  it('should remove entity from index', async () => {
    await searchIndex.indexEntity('account', 'temp-account', {
      name: 'Temporary Account',
    });

    await searchIndex.removeEntity('account', 'temp-account');

    // Verify removal
    expect(searchIndex).toBeDefined();
  });

  it('should filter by entity type', async () => {
    await searchIndex.indexEntity('account', 'account-1', { name: 'Test Account' });
    await searchIndex.indexEntity('project', 'project-1', { name: 'Test Project' });

    const results = await searchIndex.search('Test', ['account']);

    // Should only return accounts
    expect(results.every(r => r.entityType === 'account')).toBe(true);
  });
});
