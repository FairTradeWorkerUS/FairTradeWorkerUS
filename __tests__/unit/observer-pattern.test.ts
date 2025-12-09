// Tests - Unit: Observer Pattern
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi } from 'vitest';
import { Observable } from '@/lib/observer/observer-pattern';

describe('Observable', () => {
  it('should notify observers', async () => {
    const observable = new Observable<string>();
    const observer1 = vi.fn();
    const observer2 = vi.fn();

    observable.subscribe(observer1);
    observable.subscribe(observer2);

    await observable.notify('test');

    expect(observer1).toHaveBeenCalledWith('test');
    expect(observer2).toHaveBeenCalledWith('test');
  });

  it('should unsubscribe observer', async () => {
    const observable = new Observable<string>();
    const observer = vi.fn();

    const unsubscribe = observable.subscribe(observer);
    unsubscribe();

    await observable.notify('test');
    expect(observer).not.toHaveBeenCalled();
  });

  it('should count observers', () => {
    const observable = new Observable<string>();

    observable.subscribe(() => {});
    observable.subscribe(() => {});

    expect(observable.observerCount()).toBe(2);
  });

  it('should clear all observers', async () => {
    const observable = new Observable<string>();
    const observer = vi.fn();

    observable.subscribe(observer);
    observable.clear();

    await observable.notify('test');
    expect(observer).not.toHaveBeenCalled();
  });
});
