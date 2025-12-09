// Tests - Unit: Priority Queue
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { PriorityQueue } from '@/lib/queue/priority-queue';

describe('Priority Queue', () => {
  it('should enqueue and dequeue by priority', () => {
    const queue = new PriorityQueue<string>();

    queue.enqueue('low', 1);
    queue.enqueue('high', 10);
    queue.enqueue('medium', 5);

    expect(queue.dequeue()).toBe('high');
    expect(queue.dequeue()).toBe('medium');
    expect(queue.dequeue()).toBe('low');
  });

  it('should peek without removing', () => {
    const queue = new PriorityQueue<string>();

    queue.enqueue('item', 5);
    expect(queue.peek()).toBe('item');
    expect(queue.size()).toBe(1);
  });

  it('should check if empty', () => {
    const queue = new PriorityQueue<string>();
    expect(queue.isEmpty()).toBe(true);

    queue.enqueue('item', 5);
    expect(queue.isEmpty()).toBe(false);
  });

  it('should clear queue', () => {
    const queue = new PriorityQueue<string>();

    queue.enqueue('item1', 5);
    queue.enqueue('item2', 3);
    queue.clear();

    expect(queue.isEmpty()).toBe(true);
    expect(queue.size()).toBe(0);
  });
});
