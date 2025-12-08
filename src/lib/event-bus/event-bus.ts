// Enterprise CRM - Event Bus
// v2.2.0-400K-CRUISE-CONTROL
// Pub/sub event system

export type EventHandler<T = any> = (event: T) => Promise<void> | void;

export interface EventSubscription {
  id: string;
  eventType: string;
  handler: EventHandler;
  unsubscribe: () => void;
}

/**
 * Event Bus
 * Pub/sub event system for decoupled communication
 */
export class EventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private subscriptions: Map<string, EventSubscription[]> = new Map();

  /**
   * Subscribe to event
   */
  subscribe<T = any>(eventType: string, handler: EventHandler<T>): EventSubscription {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    this.handlers.get(eventType)!.add(handler);

    const subscriptionId = crypto.randomUUID();
    const subscription: EventSubscription = {
      id: subscriptionId,
      eventType,
      handler,
      unsubscribe: () => this.unsubscribe(subscriptionId, eventType),
    };

    if (!this.subscriptions.has(eventType)) {
      this.subscriptions.set(eventType, []);
    }
    this.subscriptions.get(eventType)!.push(subscription);

    return subscription;
  }

  /**
   * Unsubscribe from event
   */
  unsubscribe(subscriptionId: string, eventType: string): void {
    const subscriptions = this.subscriptions.get(eventType);
    if (!subscriptions) {
      return;
    }

    const subscription = subscriptions.find(s => s.id === subscriptionId);
    if (!subscription) {
      return;
    }

    const handlers = this.handlers.get(eventType);
    if (handlers) {
      handlers.delete(subscription.handler);
    }

    const index = subscriptions.indexOf(subscription);
    subscriptions.splice(index, 1);
  }

  /**
   * Publish event
   */
  async publish<T = any>(eventType: string, event: T): Promise<void> {
    const handlers = this.handlers.get(eventType);
    if (!handlers || handlers.size === 0) {
      return;
    }

    const promises = Array.from(handlers).map(handler => {
      try {
        return Promise.resolve(handler(event));
      } catch (error) {
        console.error(`Error in event handler for ${eventType}:`, error);
        return Promise.resolve();
      }
    });

    await Promise.all(promises);
  }

  /**
   * Clear all subscriptions
   */
  clear(): void {
    this.handlers.clear();
    this.subscriptions.clear();
  }
}
