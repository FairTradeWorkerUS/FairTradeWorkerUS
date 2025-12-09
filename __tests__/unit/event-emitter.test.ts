// Tests - Unit: Event Emitter
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from '@/lib/event/event-emitter';

interface TestEvents {
  test: string;
  data: { value: number };
}

describe('Event Emitter', () => {
  it('should emit and handle events', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const handler = vi.fn();

    emitter.on('test', handler);
    await emitter.emit('test', 'hello');

    expect(handler).toHaveBeenCalledWith('hello');
  });

  it('should handle once listeners', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const handler = vi.fn();

    emitter.once('test', handler);
    await emitter.emit('test', 'hello');
    await emitter.emit('test', 'world');

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith('hello');
  });

  it('should unsubscribe handlers', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const handler = vi.fn();

    const unsubscribe = emitter.on('test', handler);
    unsubscribe();
    await emitter.emit('test', 'hello');

    expect(handler).not.toHaveBeenCalled();
  });

  it('should count listeners', () => {
    const emitter = new EventEmitter<TestEvents>();
    
    emitter.on('test', () => {});
    emitter.on('test', () => {});

    expect(emitter.listenerCount('test')).toBe(2);
  });
});
