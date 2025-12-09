// Enterprise CRM - Priority Queue
// v2.2.0-400K-CRUISE-CONTROL
// Priority queue data structure

export interface PriorityQueueItem<T> {
  priority: number;
  value: T;
}

/**
 * Priority Queue
 * Heap-based priority queue implementation
 */
export class PriorityQueue<T> {
  private heap: PriorityQueueItem<T>[] = [];

  /**
   * Enqueue item with priority
   */
  enqueue(value: T, priority: number): void {
    this.heap.push({ priority, value });
    this.bubbleUp(this.heap.length - 1);
  }

  /**
   * Dequeue highest priority item
   */
  dequeue(): T | null {
    if (this.isEmpty()) return null;

    const root = this.heap[0];
    const last = this.heap.pop()!;

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }

    return root.value;
  }

  /**
   * Peek at highest priority item without removing
   */
  peek(): T | null {
    return this.isEmpty() ? null : this.heap[0].value;
  }

  /**
   * Check if queue is empty
   */
  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  /**
   * Get queue size
   */
  size(): number {
    return this.heap.length;
  }

  /**
   * Clear queue
   */
  clear(): void {
    this.heap = [];
  }

  /**
   * Bubble up element in heap
   */
  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);

      if (this.heap[parentIndex].priority >= this.heap[index].priority) {
        break;
      }

      [this.heap[parentIndex], this.heap[index]] = [
        this.heap[index],
        this.heap[parentIndex],
      ];

      index = parentIndex;
    }
  }

  /**
   * Bubble down element in heap
   */
  private bubbleDown(index: number): void {
    while (true) {
      let largest = index;
      const left = 2 * index + 1;
      const right = 2 * index + 2;

      if (
        left < this.heap.length &&
        this.heap[left].priority > this.heap[largest].priority
      ) {
        largest = left;
      }

      if (
        right < this.heap.length &&
        this.heap[right].priority > this.heap[largest].priority
      ) {
        largest = right;
      }

      if (largest === index) break;

      [this.heap[index], this.heap[largest]] = [
        this.heap[largest],
        this.heap[index],
      ];

      index = largest;
    }
  }
}
