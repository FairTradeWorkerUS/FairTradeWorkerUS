// Enterprise CRM - Task Queue
// v2.2.0-400K-CRUISE-CONTROL
// Background task queue with priority support

export interface Task<T = any> {
  id: string;
  type: string;
  payload: T;
  priority: number;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  scheduledFor?: Date;
}

export interface TaskResult {
  success: boolean;
  result?: any;
  error?: string;
}

export type TaskHandler<T = any> = (payload: T) => Promise<TaskResult>;

/**
 * Task Queue
 * Background task processing with priority and retries
 */
export class TaskQueue {
  private queue: Task[] = [];
  private handlers: Map<string, TaskHandler> = new Map();
  private processing: boolean = false;
  private concurrency: number = 5;
  private activeTasks: number = 0;

  constructor(concurrency: number = 5) {
    this.concurrency = concurrency;
  }

  /**
   * Register task handler
   */
  registerHandler<T>(type: string, handler: TaskHandler<T>): void {
    this.handlers.set(type, handler as TaskHandler);
  }

  /**
   * Enqueue task
   */
  enqueue<T>(type: string, payload: T, priority: number = 0, scheduledFor?: Date): string {
    const task: Task<T> = {
      id: crypto.randomUUID(),
      type,
      payload,
      priority,
      attempts: 0,
      maxAttempts: 3,
      createdAt: new Date(),
      scheduledFor,
    };

    this.queue.push(task);
    this.queue.sort((a, b) => b.priority - a.priority);

    if (!this.processing) {
      this.process();
    }

    return task.id;
  }

  /**
   * Process queue
   */
  private async process(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0 || this.activeTasks > 0) {
      while (this.activeTasks < this.concurrency && this.queue.length > 0) {
        const task = this.queue.shift();
        if (!task) break;

        // Check if task is scheduled for future
        if (task.scheduledFor && task.scheduledFor > new Date()) {
          this.queue.push(task);
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }

        this.activeTasks++;
        this.executeTask(task).finally(() => {
          this.activeTasks--;
        });
      }

      if (this.activeTasks > 0) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    this.processing = false;
  }

  /**
   * Execute task
   */
  private async executeTask(task: Task): Promise<void> {
    const handler = this.handlers.get(task.type);
    if (!handler) {
      console.error(`No handler for task type: ${task.type}`);
      return;
    }

    try {
      task.attempts++;
      const result = await handler(task.payload);

      if (!result.success && task.attempts < task.maxAttempts) {
        // Retry task
        this.queue.push(task);
        this.queue.sort((a, b) => b.priority - a.priority);
      }
    } catch (error: any) {
      if (task.attempts < task.maxAttempts) {
        // Retry task
        this.queue.push(task);
        this.queue.sort((a, b) => b.priority - a.priority);
      } else {
        console.error(`Task ${task.id} failed after ${task.attempts} attempts:`, error);
      }
    }
  }

  /**
   * Get queue size
   */
  size(): number {
    return this.queue.length;
  }

  /**
   * Clear queue
   */
  clear(): void {
    this.queue = [];
  }
}
