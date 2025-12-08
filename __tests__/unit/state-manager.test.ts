// Tests - Unit: State Manager
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StateManager } from '@/lib/state/state-manager';

describe('State Manager', () => {
  let stateManager: StateManager<{ count: number }>;

  beforeEach(() => {
    stateManager = new StateManager({ count: 0 });
  });

  it('should initialize with initial state', () => {
    expect(stateManager.getState()).toEqual({ count: 0 });
  });

  it('should update state', () => {
    stateManager.setState({ count: 10 });
    expect(stateManager.getState()).toEqual({ count: 10 });
  });

  it('should update state with function', () => {
    stateManager.setState(prev => ({ count: prev.count + 1 }));
    expect(stateManager.getState()).toEqual({ count: 1 });
  });

  it('should notify subscribers on state change', () => {
    const handler = vi.fn();
    stateManager.subscribe(handler);

    stateManager.setState({ count: 5 });

    expect(handler).toHaveBeenCalledWith({ count: 5 }, { count: 0 });
  });

  it('should unsubscribe from state changes', () => {
    const handler = vi.fn();
    const subscription = stateManager.subscribe(handler);

    stateManager.setState({ count: 1 });
    expect(handler).toHaveBeenCalledTimes(1);

    subscription.unsubscribe();
    stateManager.setState({ count: 2 });
    expect(handler).toHaveBeenCalledTimes(1); // Should not be called again
  });

  it('should handle multiple subscribers', () => {
    const handler1 = vi.fn();
    const handler2 = vi.fn();

    stateManager.subscribe(handler1);
    stateManager.subscribe(handler2);

    stateManager.setState({ count: 10 });

    expect(handler1).toHaveBeenCalled();
    expect(handler2).toHaveBeenCalled();
  });
});
