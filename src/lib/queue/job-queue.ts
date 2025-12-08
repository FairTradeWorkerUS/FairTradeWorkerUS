// Enterprise CRM - Job Queue
// v2.2.0-400K-CRUISE-CONTROL
// Background job processing queue

/**
 * Job Queue
 * Manages background job processing
 */
export class JobQueue {
  private queue: Array<Job> = [];
  private processing: boolean = false;
  private maxConcurrency: number = 5;
  private activeJobs: Set<string> = new Set();

  /**
   * Enqueue job
   */
  async enqueue(job: Omit<Job, 'id' | 'createdAt' | 'status'>): Promise<string> {
    const jobId = crypto.randomUUID();
    const fullJob: Job = {
      id: jobId,
      ...job,
      status: 'pending',
      createdAt: new Date(),
    };

    this.queue.push(fullJob);

    // Start processing if not already running
    if (!this.processing) {
      this.processQueue();
    }

    return jobId;
  }

  /**
   * Process queue
   */
  private async processQueue(): Promise<void> {
    if (this.processing) return;

    this.processing = true;

    while (this.queue.length > 0 && this.activeJobs.size < this.maxConcurrency) {
      const job = this.queue.shift();
      if (!job) break;

      this.activeJobs.add(job.id);
      this.processJob(job).finally(() => {
        this.activeJobs.delete(job.id);
      });
    }

    this.processing = false;

    // Continue processing if queue still has jobs
    if (this.queue.length > 0) {
      setTimeout(() => this.processQueue(), 100);
    }
  }

  /**
   * Process single job
   */
  private async processJob(job: Job): Promise<void> {
    try {
      job.status = 'processing';
      await job.handler(job.data);
      job.status = 'completed';
      job.completedAt = new Date();
    } catch (error: any) {
      job.status = 'failed';
      job.error = error.message;
      job.failedAt = new Date();

      // Retry logic
      if (job.retries < (job.maxRetries || 3)) {
        job.retries++;
        job.status = 'pending';
        this.queue.push(job);
      }
    }
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): Job | null {
    // Search in queue and active jobs
    const allJobs = [...this.queue, ...Array.from(this.activeJobs).map(id => ({ id } as Job))];
    return allJobs.find(j => j.id === jobId) || null;
  }
}

export interface Job {
  id: string;
  type: string;
  data: Record<string, any>;
  handler: (data: Record<string, any>) => Promise<void>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  retries: number;
  maxRetries?: number;
  createdAt: Date;
  completedAt?: Date;
  failedAt?: Date;
  error?: string;
}
