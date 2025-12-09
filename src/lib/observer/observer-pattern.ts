// Enterprise CRM - Observer Pattern
// v2.2.0-400K-CRUISE-CONTROL
// Observer pattern implementation

export type Observer<T> = (data: T) => void | Promise<void>;

/**
 * Observable
 * Observer pattern implementation
 */
export class Observable<T> {
  private observers: Set<Observer<T>> = new Set();

  /**
   * Subscribe observer
   */
  subscribe(observer: Observer<T>): () => void {
    this.observers.add(observer);

    // Return unsubscribe function
    return () => {
      this.observers.delete(observer);
    };
  }

  /**
   * Unsubscribe observer
   */
  unsubscribe(observer: Observer<T>): void {
    this.observers.delete(observer);
  }

  /**
   * Notify all observers
   */
  async notify(data: T): Promise<void> {
    const promises = Array.from(this.observers).map(observer => {
      try {
        return Promise.resolve(observer(data));
      } catch (error) {
        console.error('Error in observer:', error);
        return Promise.resolve();
      }
    });

    await Promise.all(promises);
  }

  /**
   * Get observer count
   */
  observerCount(): number {
    return this.observers.size;
  }

  /**
   * Clear all observers
   */
  clear(): void {
    this.observers.clear();
  }
}
