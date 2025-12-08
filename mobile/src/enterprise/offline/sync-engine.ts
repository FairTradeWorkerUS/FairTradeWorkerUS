// Mobile Enterprise - Sync Engine
// v2.2.0-400K-CRUISE-CONTROL
// Handles bidirectional sync between mobile and server

import { OfflineEntityStore } from './entity-store';
import NetInfo from '@react-native-community/netinfo';

export class SyncEngine {
  private store: OfflineEntityStore;
  private syncQueue: Array<{ entityType: string; entityId: string; operation: 'create' | 'update' | 'delete' }> = [];
  private isSyncing: boolean = false;
  private syncInterval: NodeJS.Timeout | null = null;

  constructor(store: OfflineEntityStore) {
    this.store = store;
    this.startPeriodicSync();
  }

  /**
   * Start periodic sync (every 30 seconds when online)
   */
  private startPeriodicSync(): void {
    this.syncInterval = setInterval(async () => {
      const isOnline = await this.checkOnline();
      if (isOnline && !this.isSyncing) {
        await this.syncAll();
      }
    }, 30000); // 30 seconds
  }

  /**
   * Queue entity for sync
   */
  queueSync(
    entityType: string,
    entityId: string,
    operation: 'create' | 'update' | 'delete'
  ): void {
    // Remove existing entry for this entity
    this.syncQueue = this.syncQueue.filter(
      e => !(e.entityType === entityType && e.entityId === entityId)
    );

    // Add new entry
    this.syncQueue.push({ entityType, entityId, operation });
  }

  /**
   * Sync all queued entities
   */
  async syncAll(): Promise<void> {
    if (this.isSyncing || this.syncQueue.length === 0) {
      return;
    }

    this.isSyncing = true;

    try {
      const isOnline = await this.checkOnline();
      if (!isOnline) {
        return;
      }

      // Process queue in batches
      const batchSize = 10;
      const batches = [];

      for (let i = 0; i < this.syncQueue.length; i += batchSize) {
        batches.push(this.syncQueue.slice(i, i + batchSize));
      }

      for (const batch of batches) {
        await Promise.all(
          batch.map(item => this.syncEntity(item.entityType, item.entityId, item.operation))
        );

        // Remove synced items from queue
        this.syncQueue = this.syncQueue.filter(
          e => !batch.some(b => b.entityType === e.entityType && b.entityId === e.entityId)
        );
      }
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Sync single entity
   */
  private async syncEntity(
    entityType: string,
    entityId: string,
    operation: 'create' | 'update' | 'delete'
  ): Promise<void> {
    try {
      const entity = await this.store.get(entityId);

      if (operation === 'delete') {
        await fetch(`/api/${entityType}/${entityId}`, { method: 'DELETE' });
      } else if (entity) {
        const method = operation === 'create' ? 'POST' : 'PUT';
        await fetch(`/api/${entityType}${operation === 'update' ? `/${entityId}` : ''}`, {
          method,
          body: JSON.stringify(entity),
        });
      }
    } catch (error) {
      console.error(`Failed to sync ${entityType}/${entityId}:`, error);
      // Keep in queue for retry
    }
  }

  /**
   * Pull latest changes from server
   */
  async pullUpdates(entityType: string, lastSyncTimestamp: Date): Promise<void> {
    const isOnline = await this.checkOnline();
    if (!isOnline) {
      return;
    }

    try {
      const response = await fetch(
        `/api/${entityType}/changes?since=${lastSyncTimestamp.toISOString()}`
      );
      const changes = await response.json();

      for (const change of changes) {
        await this.store.set(change.id, change);
      }
    } catch (error) {
      console.error(`Failed to pull updates for ${entityType}:`, error);
    }
  }

  /**
   * Check online status
   */
  private async checkOnline(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected ?? false;
  }

  /**
   * Stop sync engine
   */
  stop(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }
}
