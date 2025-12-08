// Offline Queue Manager
// Stores API requests when offline and replays them when connection is restored

interface QueuedRequest {
  id: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
  idempotencyKey: string;
}

const QUEUE_MAX_SIZE = 50;
const DB_NAME = 'offlineQueue';
const DB_VERSION = 1;
const STORE_NAME = 'requests';

class OfflineQueue {
  private db: IDBDatabase | null = null;

  /**
   * Initialize IndexedDB
   */
  async init(): Promise<void> {
    if (typeof window === 'undefined') return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  /**
   * Add request to queue
   */
  async enqueue(
    url: string,
    method: string,
    headers: Record<string, string>,
    body?: string,
    idempotencyKey?: string
  ): Promise<string> {
    if (!this.db) {
      await this.init();
    }

    const request: QueuedRequest = {
      id: crypto.randomUUID(),
      url,
      method,
      headers,
      body,
      timestamp: Date.now(),
      idempotencyKey: idempotencyKey || crypto.randomUUID(),
    };

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      // Check queue size - FIFO drop oldest if at max
      const countRequest = store.count();
      countRequest.onsuccess = () => {
        if (countRequest.result >= QUEUE_MAX_SIZE) {
          // Delete oldest request
          const index = store.index('timestamp');
          const getAllRequest = index.getAll();
          getAllRequest.onsuccess = () => {
            const requests = getAllRequest.result;
            if (requests.length > 0) {
              const oldest = requests[0];
              store.delete(oldest.id);
            }

            // Add new request
            const addRequest = store.add(request);
            addRequest.onsuccess = () => resolve(request.id);
            addRequest.onerror = () => reject(addRequest.error);
          };
        } else {
          // Add new request
          const addRequest = store.add(request);
          addRequest.onsuccess = () => resolve(request.id);
          addRequest.onerror = () => reject(addRequest.error);
        }
      };
    });
  }

  /**
   * Get all queued requests
   */
  async getAll(): Promise<QueuedRequest[]> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const getAllRequest = store.getAll();

      getAllRequest.onsuccess = () => resolve(getAllRequest.result);
      getAllRequest.onerror = () => reject(getAllRequest.error);
    });
  }

  /**
   * Remove request from queue
   */
  async remove(id: string): Promise<void> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const deleteRequest = store.delete(id);

      deleteRequest.onsuccess = () => resolve();
      deleteRequest.onerror = () => reject(deleteRequest.error);
    });
  }

  /**
   * Clear all queued requests
   */
  async clear(): Promise<void> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const clearRequest = store.clear();

      clearRequest.onsuccess = () => resolve();
      clearRequest.onerror = () => reject(clearRequest.error);
    });
  }

  /**
   * Replay all queued requests
   */
  async replay(): Promise<void> {
    const requests = await this.getAll();

    for (const request of requests) {
      try {
        const response = await fetch(request.url, {
          method: request.method,
          headers: {
            ...request.headers,
            'Idempotency-Key': request.idempotencyKey,
          },
          body: request.body,
        });

        if (response.ok) {
          // Remove successful request from queue
          await this.remove(request.id);
          console.log(`[OfflineQueue] Replayed request ${request.id} successfully`);
        } else {
          // Keep in queue for retry if still offline
          if (navigator.onLine) {
            console.warn(`[OfflineQueue] Replay failed for ${request.id}: ${response.status}`);
          }
        }
      } catch (error) {
        // Keep in queue if still offline or network error
        if (navigator.onLine) {
          console.error(`[OfflineQueue] Replay error for ${request.id}:`, error);
        }
      }
    }
  }

  /**
   * Get queue size
   */
  async size(): Promise<number> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const countRequest = store.count();

      countRequest.onsuccess = () => resolve(countRequest.result);
      countRequest.onerror = () => reject(countRequest.error);
    });
  }
}

// Singleton instance
export const offlineQueue = new OfflineQueue();

/**
 * Intercept fetch requests when offline
 */
if (typeof window !== 'undefined') {
  // Initialize queue on load
  offlineQueue.init().catch(console.error);

  // Listen for online event and replay queue
  window.addEventListener('online', () => {
    console.log('[OfflineQueue] Connection restored, replaying queued requests...');
    offlineQueue.replay().catch(console.error);
  });
}
