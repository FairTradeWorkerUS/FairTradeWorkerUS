// Enterprise CRM - Event Bus
// v2.2.0-400K-CRUISE-CONTROL
// Global event bus implementation

export type EventHandler<T = any> = (event: T) => void | Promise<void>;
export type EventFilter<T = any> = (event: T) => boolean;

export interface EventSubscription {
  unsubscribe: () => void;
}

/**
 * Event Bus
 * Global event bus for pub/sub communication
 */
export class EventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private middleware: Array<(event: any) => any> = [];

  /**
   * Subscribe to event
   */
  subscribe<T = any>(
    eventType: string,
    handler: EventHandler<T>,
    filter?: EventFilter<T>
  ): EventSubscription {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    const wrappedHandler: EventHandler<T> = async (event: T) => {
      if (!filter || filter(event)) {
        await handler(event);
      }
    };

    this.handlers.get(eventType)!.add(wrappedHandler as EventHandler);

    return {
      unsubscribe: () => {
        this.handlers.get(eventType)?.delete(wrappedHandler as EventHandler);
      },
    };
  }

  /**
   * Publish event
   */
  async publish<T = any>(eventType: string, event: T): Promise<void> {
    // Apply middleware
    let processedEvent = event;
    for (const middlewareFn of this.middleware) {
      processedEvent = middlewareFn(processedEvent) || processedEvent;
    }

    // Notify handlers
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      const promises = Array.from(handlers).map(async handler => {
        try {
          await handler(processedEvent);
        } catch (error) {
          console.error(`Error in event handler for ${eventType}:`, error);
        }
      });
      await Promise.all(promises);
    }

    // Notify wildcard handlers
    const wildcardHandlers = this.handlers.get('*');
    if (wildcardHandlers) {
      const promises = Array.from(wildcardHandlers).map(async handler => {
        try {
          await handler({ type: eventType, data: processedEvent });
        } catch (error) {
          console.error(`Error in wildcard event handler:`, error);
        }
      });
      await Promise.all(promises);
    }
  }

  /**
   * Add middleware
   */
  use(middleware: (event: any) => any): void {
    this.middleware.push(middleware);
  }

  /**
   * Remove all handlers for event type
   */
  clear(eventType?: string): void {
    if (eventType) {
      this.handlers.delete(eventType);
    } else {
      this.handlers.clear();
    }
  }

  /**
   * Get handler count
   */
  handlerCount(eventType: string): number {
    return this.handlers.get(eventType)?.size || 0;
  }
}

// Global singleton instance
export const globalEventBus = new EventBus();
