// Tests - Unit: Task Queue
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TaskQueue } from '@/lib/queue/task-queue';

describe('Task Queue', () => {
  let queue: TaskQueue;

  beforeEach(() => {
    queue = new TaskQueue(2);
  });

  it('should enqueue and process tasks', async () => {
    const handler = vi.fn().mockResolvedValue({ success: true });
    queue.registerHandler('test', handler);

    queue.enqueue('test', { data: 'test' });
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(handler).toHaveBeenCalled();
  });

  it('should respect priority', () => {
    queue.enqueue('test', {}, 1);
    queue.enqueue('test', {}, 3);
    queue.enqueue('test', {}, 2);

    const tasks = (queue as any).queue;
    expect(tasks[0].priority).toBe(3);
    expect(tasks[1].priority).toBe(2);
    expect(tasks[2].priority).toBe(1);
  });

  it('should retry failed tasks', async () => {
    let attempts = 0;
    const handler = vi.fn().mockImplementation(async () => {
      attempts++;
      if (attempts < 3) {
        return { success: false };
      }
      return { success: true };
    });

    queue.registerHandler('test', handler);
    queue.enqueue('test', {});

    await new Promise(resolve => setTimeout(resolve, 500));

    expect(handler).toHaveBeenCalledTimes(3);
  });
});
