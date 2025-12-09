// Enterprise CRM - Worker Pool
// v2.2.0-400K-CRUISE-CONTROL
// Worker thread pool management

export type WorkerTask<T, R> = (data: T) => R | Promise<R>;

export interface WorkerPoolConfig {
  size: number;
  timeout?: number;
}

/**
 * Worker Pool
 * Manage pool of workers for parallel processing
 */
export class WorkerPool<T, R> {
  private workers: Array<{
    id: number;
    busy: boolean;
    currentTask?: Promise<any>;
  }> = [];
  private queue: Array<{
    data: T;
    resolve: (value: R) => void;
    reject: (error: any) => void;
  }> = [];
  private taskFn: WorkerTask<T, R>;
  private config: Required<WorkerPoolConfig>;

  constructor(taskFn: WorkerTask<T, R>, config: WorkerPoolConfig) {
    this.taskFn = taskFn;
    this.config = {
      size: config.size,
      timeout: config.timeout || 30000,
    };

    // Initialize workers
    for (let i = 0; i < this.config.size; i++) {
      this.workers.push({
        id: i,
        busy: false,
      });
    }
  }

  /**
   * Execute task
   */
  async execute(data: T): Promise<R> {
    return new Promise((resolve, reject) => {
      this.queue.push({ data, resolve, reject });
      this.processQueue();
    });
  }

  /**
   * Process queue
   */
  private async processQueue(): Promise<void> {
    if (this.queue.length === 0) return;

    const availableWorker = this.workers.find(w => !w.busy);
    if (!availableWorker) return;

    const task = this.queue.shift();
    if (!task) return;

    availableWorker.busy = true;

    const taskPromise = Promise.race([
      Promise.resolve(this.taskFn(task.data)),
      new Promise<R>((_, reject) => {
        setTimeout(() => {
          reject(new Error(`Task timeout after ${this.config.timeout}ms`));
        }, this.config.timeout);
      }),
    ])
      .then(result => {
        task.resolve(result);
        return result;
      })
      .catch(error => {
        task.reject(error);
        throw error;
      })
      .finally(() => {
        availableWorker.busy = false;
        availableWorker.currentTask = undefined;
        this.processQueue();
      });

    availableWorker.currentTask = taskPromise;
  }

  /**
   * Get pool stats
   */
  getStats() {
    return {
      total: this.workers.length,
      busy: this.workers.filter(w => w.busy).length,
      idle: this.workers.filter(w => !w.busy).length,
      queued: this.queue.length,
    };
  }

  /**
   * Drain pool (wait for all tasks to complete)
   */
  async drain(): Promise<void> {
    while (this.queue.length > 0 || this.workers.some(w => w.busy)) {
      await Promise.race(
        this.workers
          .filter(w => w.currentTask)
          .map(w => w.currentTask!)
      ).catch(() => {});
    }
  }
}
