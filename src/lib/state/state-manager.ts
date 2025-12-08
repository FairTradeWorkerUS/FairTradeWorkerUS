// Enterprise CRM - State Manager
// v2.2.0-400K-CRUISE-CONTROL
// Centralized state management with persistence

export interface StateSubscription<T = any> {
  id: string;
  unsubscribe: () => void;
}

export type StateChangeHandler<T = any> = (newState: T, oldState: T) => void;

/**
 * State Manager
 * Manages application state with subscriptions and persistence
 */
export class StateManager<T = any> {
  private state: T;
  private subscribers: Map<string, Set<StateChangeHandler<T>>> = new Map();
  private subscriptions: Map<string, StateSubscription<T>[]> = new Map();
  private persistenceKey?: string;

  constructor(initialState: T, persistenceKey?: string) {
    this.state = initialState;
    this.persistenceKey = persistenceKey;

    if (persistenceKey && typeof window !== 'undefined') {
      this.loadFromPersistence();
    }
  }

  /**
   * Get current state
   */
  getState(): T {
    return this.state;
  }

  /**
   * Update state
   */
  setState(updater: T | ((prevState: T) => T)): void {
    const oldState = this.state;
    this.state = typeof updater === 'function' 
      ? (updater as (prev: T) => T)(this.state)
      : updater;

    this.notifySubscribers(this.state, oldState);

    if (this.persistenceKey && typeof window !== 'undefined') {
      this.saveToPersistence();
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(handler: StateChangeHandler<T>, key: string = 'default'): StateSubscription<T> {
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set());
    }

    this.subscribers.get(key)!.add(handler);

    const subscriptionId = crypto.randomUUID();
    const subscription: StateSubscription<T> = {
      id: subscriptionId,
      unsubscribe: () => this.unsubscribe(subscriptionId, key),
    };

    if (!this.subscriptions.has(key)) {
      this.subscriptions.set(key, []);
    }
    this.subscriptions.get(key)!.push(subscription);

    return subscription;
  }

  /**
   * Unsubscribe from state changes
   */
  private unsubscribe(subscriptionId: string, key: string): void {
    const subscriptions = this.subscriptions.get(key);
    if (!subscriptions) {
      return;
    }

    const subscription = subscriptions.find(s => s.id === subscriptionId);
    if (!subscription) {
      return;
    }

    const index = subscriptions.indexOf(subscription);
    subscriptions.splice(index, 1);
  }

  /**
   * Notify all subscribers
   */
  private notifySubscribers(newState: T, oldState: T): void {
    for (const [key, handlers] of this.subscribers.entries()) {
      for (const handler of handlers) {
        try {
          handler(newState, oldState);
        } catch (error) {
          console.error(`Error in state change handler for ${key}:`, error);
        }
      }
    }
  }

  /**
   * Load state from persistence
   */
  private loadFromPersistence(): void {
    if (!this.persistenceKey) {
      return;
    }

    try {
      const stored = localStorage.getItem(this.persistenceKey);
      if (stored) {
        this.state = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading state from persistence:', error);
    }
  }

  /**
   * Save state to persistence
   */
  private saveToPersistence(): void {
    if (!this.persistenceKey) {
      return;
    }

    try {
      localStorage.setItem(this.persistenceKey, JSON.stringify(this.state));
    } catch (error) {
      console.error('Error saving state to persistence:', error);
    }
  }

  /**
   * Clear all subscriptions
   */
  clear(): void {
    this.subscribers.clear();
    this.subscriptions.clear();
  }
}
