// Unit Tests for KV TTL Drift Guard
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setWithDriftGuard, getWithDriftGuard } from '@/lib/kv-ttl-drift-guard';
import { kvWrapper } from '@/lib/spark-kv-wrapper';

// Mock kvWrapper
vi.mock('@/lib/spark-kv-wrapper', () => ({
  kvWrapper: {
    get: vi.fn(),
    set: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('KV TTL Drift Guard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should set value if current is null', async () => {
    (kvWrapper.get as any).mockResolvedValue(null);

    const result = await setWithDriftGuard('test-key', 'test-value', 86400, 100);

    expect(kvWrapper.set).toHaveBeenCalledWith('test-key', 'test-value');
    expect(result.unchanged).toBe(true);
    expect(result.value).toBe('test-value');
  });

  it('should detect drift when value changes during delay', async () => {
    (kvWrapper.get as any)
      .mockResolvedValueOnce('original-value') // First check
      .mockResolvedValueOnce('modified-value'); // After delay

    const promise = setWithDriftGuard('test-key', 'new-value', 86400, 100);

    // Advance time to trigger delay check
    vi.advanceTimersByTime(100);

    const result = await promise;

    expect(result.unchanged).toBe(false);
    expect(result.value).toBe('modified-value');
    expect(kvWrapper.set).not.toHaveBeenCalled(); // Should not overwrite
  });

  it('should set value if unchanged after delay', async () => {
    (kvWrapper.get as any)
      .mockResolvedValueOnce('original-value')
      .mockResolvedValueOnce('original-value'); // Unchanged

    const promise = setWithDriftGuard('test-key', 'new-value', 86400, 100);

    vi.advanceTimersByTime(100);

    const result = await promise;

    expect(result.unchanged).toBe(true);
    expect(result.value).toBe('new-value');
    expect(kvWrapper.set).toHaveBeenCalledWith('test-key', 'new-value');
  });
});
