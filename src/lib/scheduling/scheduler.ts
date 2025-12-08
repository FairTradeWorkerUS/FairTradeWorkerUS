// Enterprise CRM - Task Scheduler
// v2.2.0-400K-CRUISE-CONTROL
// Scheduled task execution system

/**
 * Task Scheduler
 * Manages scheduled tasks and cron jobs
 */
export class TaskScheduler {
  private schedules: Map<string, ScheduledTask> = new Map();
  private timers: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Schedule task
   */
  schedule(taskId: string, cronExpression: string, handler: () => Promise<void>): void {
    const task: ScheduledTask = {
      id: taskId,
      cronExpression,
      handler,
      lastRun: undefined,
      nextRun: this.calculateNextRun(cronExpression),
    };

    this.schedules.set(taskId, task);
    this.startSchedule(taskId, task);
  }

  /**
   * Unschedule task
   */
  unschedule(taskId: string): void {
    const timer = this.timers.get(taskId);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(taskId);
    }
    this.schedules.delete(taskId);
  }

  /**
   * Start schedule for task
   */
  private startSchedule(taskId: string, task: ScheduledTask): void {
    const now = Date.now();
    const nextRunTime = task.nextRun!.getTime();
    const delay = Math.max(0, nextRunTime - now);

    const timer = setTimeout(async () => {
      try {
        await task.handler();
        task.lastRun = new Date();
      } catch (error) {
        console.error(`[Scheduler] Task ${taskId} failed:`, error);
      }

      // Reschedule for next run
      task.nextRun = this.calculateNextRun(task.cronExpression);
      this.startSchedule(taskId, task);
    }, delay);

    this.timers.set(taskId, timer);
  }

  /**
   * Calculate next run time from cron expression
   * Simplified cron parser (minute hour day month weekday)
   */
  private calculateNextRun(cronExpression: string): Date {
    // Simplified: parse cron and calculate next run
    // In production, use a proper cron library
    const now = new Date();
    const next = new Date(now.getTime() + 60000); // Default: next minute
    return next;
  }

  /**
   * Get all scheduled tasks
   */
  getScheduledTasks(): ScheduledTask[] {
    return Array.from(this.schedules.values());
  }
}

export interface ScheduledTask {
  id: string;
  cronExpression: string;
  handler: () => Promise<void>;
  lastRun?: Date;
  nextRun?: Date;
}
