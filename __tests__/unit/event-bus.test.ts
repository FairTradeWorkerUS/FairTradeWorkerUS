// Tests - Unit: Event Bus
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { EventBus } from '@/lib/event-bus/event-bus';

describe('Event Bus', () => {
  let eventBus: EventBus;

  beforeEach(() => {
    eventBus = new EventBus();
  });

  it('should subscribe and publish events', async () => {
    let receivedEvent: any = null;

    eventBus.subscribe('test.event', (event) => {
      receivedEvent = event;
    });

    await eventBus.publish('test.event', { data: 'test' });

    expect(receivedEvent).toEqual({ data: 'test' });
  });

  it('should handle multiple subscribers', async () => {
    const received: any[] = [];

    eventBus.subscribe('test.event', (event) => {
      received.push(event);
    });

    eventBus.subscribe('test.event', (event) => {
      received.push(event);
    });

    await eventBus.publish('test.event', { data: 'test' });

    expect(received).toHaveLength(2);
  });

  it('should unsubscribe from events', async () => {
    let receivedCount = 0;

    const subscription = eventBus.subscribe('test.event', () => {
      receivedCount++;
    });

    await eventBus.publish('test.event', {});
    expect(receivedCount).toBe(1);

    subscription.unsubscribe();
    await eventBus.publish('test.event', {});

    expect(receivedCount).toBe(1); // Should not increment
  });

  it('should handle async handlers', async () => {
    let resolved = false;

    eventBus.subscribe('test.event', async () => {
      await new Promise(resolve => setTimeout(resolve, 10));
      resolved = true;
    });

    await eventBus.publish('test.event', {});

    expect(resolved).toBe(true);
  });
});
