// Tests - Unit: Event Bus
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi } from 'vitest';
import { EventBus } from '@/lib/event/event-bus';

describe('Event Bus', () => {
  it('should subscribe and publish events', async () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.subscribe('test', handler);
    await bus.publish('test', { data: 'value' });

    expect(handler).toHaveBeenCalledWith({ data: 'value' });
  });

  it('should unsubscribe', async () => {
    const bus = new EventBus();
    const handler = vi.fn();

    const subscription = bus.subscribe('test', handler);
    subscription.unsubscribe();

    await bus.publish('test', {});
    expect(handler).not.toHaveBeenCalled();
  });

  it('should filter events', async () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.subscribe('test', handler, event => event.value > 5);
    await bus.publish('test', { value: 10 });
    await bus.publish('test', { value: 3 });

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('should handle wildcard subscribers', async () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.subscribe('*', handler);
    await bus.publish('test', { data: 'value' });

    expect(handler).toHaveBeenCalled();
  });
});
