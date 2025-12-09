// Enterprise CRM - Resource Pool
// v2.2.0-400K-CRUISE-CONTROL
// Resource pooling for connection management

export interface PoolConfig {
  min?: number;
  max: number;
  acquireTimeout?: number;
  idleTimeout?: number;
}

export type ResourceFactory<T> = () => Promise<T>;
export type ResourceDestroyer<T> = (resource: T) => Promise<void>;
export type ResourceValidator<T> = (resource: T) => boolean | Promise<boolean>;

/**
 * Resource Pool
 * Manage pool of reusable resources
 */
export class ResourcePool<T> {
  private resources: T[] = [];
  private active: Set<T> = new Set();
  private waiting: Array<{
    resolve: (resource: T) => void;
    reject: (error: Error) => void;
  }> = [];
  private config: Required<PoolConfig>;
  private create: ResourceFactory<T>;
  private destroy: ResourceDestroyer<T>;
  private validate?: ResourceValidator<T>;

  constructor(
    config: PoolConfig,
    create: ResourceFactory<T>,
    destroy: ResourceDestroyer<T>,
    validate?: ResourceValidator<T>
  ) {
    this.config = {
      min: config.min || 0,
      max: config.max,
      acquireTimeout: config.acquireTimeout || 30000,
      idleTimeout: config.idleTimeout || 60000,
    };
    this.create = create;
    this.destroy = destroy;
    this.validate = validate;
  }

  /**
   * Acquire resource from pool
   */
  async acquire(): Promise<T> {
    // Return existing resource if available
    if (this.resources.length > 0) {
      const resource = this.resources.pop()!;
      const isValid = this.validate ? await this.validate(resource) : true;
      
      if (isValid) {
        this.active.add(resource);
        return resource;
      } else {
        // Invalid resource, destroy it
        await this.destroy(resource);
      }
    }

    // Create new resource if under max
    if (this.active.size < this.config.max) {
      const resource = await this.create();
      this.active.add(resource);
      return resource;
    }

    // Wait for resource to become available
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const index = this.waiting.findIndex(w => w.reject === reject);
        if (index >= 0) {
          this.waiting.splice(index, 1);
        }
        reject(new Error('Acquire timeout'));
      }, this.config.acquireTimeout);

      this.waiting.push({
        resolve: (resource: T) => {
          clearTimeout(timeout);
          resolve(resource);
        },
        reject: (error: Error) => {
          clearTimeout(timeout);
          reject(error);
        },
      });
    });
  }

  /**
   * Release resource back to pool
   */
  async release(resource: T): Promise<void> {
    if (!this.active.has(resource)) {
      return;
    }

    this.active.delete(resource);
    const isValid = this.validate ? await this.validate(resource) : true;

    if (isValid && this.resources.length < this.config.max) {
      // Return to pool
      if (this.waiting.length > 0) {
        const waiter = this.waiting.shift()!;
        this.active.add(resource);
        waiter.resolve(resource);
      } else {
        this.resources.push(resource);
      }
    } else {
      // Destroy invalid resource
      await this.destroy(resource);
      
      // Try to create new resource for waiting request
      if (this.waiting.length > 0 && this.active.size < this.config.max) {
        try {
          const newResource = await this.create();
          const waiter = this.waiting.shift()!;
          this.active.add(newResource);
          waiter.resolve(newResource);
        } catch (error) {
          const waiter = this.waiting.shift()!;
          waiter.reject(error as Error);
        }
      }
    }
  }

  /**
   * Get pool stats
   */
  getStats() {
    return {
      total: this.active.size + this.resources.length,
      active: this.active.size,
      idle: this.resources.length,
      waiting: this.waiting.length,
    };
  }

  /**
   * Drain pool (destroy all resources)
   */
  async drain(): Promise<void> {
    // Destroy all idle resources
    for (const resource of this.resources) {
      await this.destroy(resource);
    }
    this.resources = [];

    // Wait for all active resources to be released
    while (this.active.size > 0) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}
