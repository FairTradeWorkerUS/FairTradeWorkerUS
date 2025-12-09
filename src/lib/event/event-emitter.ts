// Enterprise CRM - Event Emitter
// v2.2.0-400K-CRUISE-CONTROL
// Type-safe event emitter with async support

export type EventHandler<T = any> = (data: T) => void | Promise<void>;
export type EventMap = Record<string, any>;

/**
 * Event Emitter
 * Type-safe event system with async handler support
 */
export class EventEmitter<T extends EventMap = EventMap> {
  private handlers: Map<keyof T, Set<EventHandler>> = new Map();

  /**
   * Subscribe to event
   */
  on<K extends keyof T>(event: K, handler: EventHandler<T[K]>): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }

    this.handlers.get(event)!.add(handler as EventHandler);

    // Return unsubscribe function
    return () => {
      this.off(event, handler as EventHandler);
    };
  }

  /**
   * Subscribe to event (once)
   */
  once<K extends keyof T>(event: K, handler: EventHandler<T[K]>): void {
    const wrappedHandler = async (data: T[K]) => {
      await handler(data);
      this.off(event, wrappedHandler as EventHandler);
    };

    this.on(event, wrappedHandler);
  }

  /**
   * Unsubscribe from event
   */
  off<K extends keyof T>(event: K, handler: EventHandler<T[K]>): void {
    const eventHandlers = this.handlers.get(event);
    if (eventHandlers) {
      eventHandlers.delete(handler as EventHandler);
      if (eventHandlers.size === 0) {
        this.handlers.delete(event);
      }
    }
  }

  /**
   * Emit event
   */
  async emit<K extends keyof T>(event: K, data: T[K]): Promise<void> {
    const eventHandlers = this.handlers.get(event);
    if (eventHandlers) {
      const promises = Array.from(eventHandlers).map(handler => {
        try {
          return Promise.resolve(handler(data));
        } catch (error) {
          console.error(`Error in event handler for ${String(event)}:`, error);
          return Promise.resolve();
        }
      });
      await Promise.all(promises);
    }
  }

  /**
   * Get listener count
   */
  listenerCount<K extends keyof T>(event: K): number {
    return this.handlers.get(event)?.size || 0;
  }

  /**
   * Remove all listeners
   */
  removeAllListeners<K extends keyof T>(event?: K): void {
    if (event) {
      this.handlers.delete(event);
    } else {
      this.handlers.clear();
    }
  }
}
