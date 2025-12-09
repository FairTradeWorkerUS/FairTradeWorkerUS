// Tests - Unit: Logger
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Logger, LogLevel } from '@/lib/logger/logger';

describe('Logger', () => {
  let logger: Logger;

  beforeEach(() => {
    logger = new Logger(LogLevel.DEBUG);
  });

  it('should log messages', async () => {
    const handler = vi.fn();
    logger.addHandler(handler);

    await logger.info('Test message');

    expect(handler).toHaveBeenCalled();
    expect(handler.mock.calls[0][0].message).toBe('Test message');
    expect(handler.mock.calls[0][0].level).toBe(LogLevel.INFO);
  });

  it('should respect min level', async () => {
    const handler = vi.fn();
    logger = new Logger(LogLevel.WARN);
    logger.addHandler(handler);

    await logger.debug('Debug message');
    expect(handler).not.toHaveBeenCalled();

    await logger.warn('Warn message');
    expect(handler).toHaveBeenCalled();
  });

  it('should include context', async () => {
    const handler = vi.fn();
    logger.addHandler(handler);
    logger.setContext({ userId: 'user1' });

    await logger.info('Test', { action: 'test' });

    const entry = handler.mock.calls[0][0];
    expect(entry.context?.userId).toBe('user1');
    expect(entry.context?.action).toBe('test');
  });

  it('should log errors', async () => {
    const handler = vi.fn();
    logger.addHandler(handler);
    const error = new Error('Test error');

    await logger.error('Error occurred', error);

    const entry = handler.mock.calls[0][0];
    expect(entry.error).toBe(error);
    expect(entry.level).toBe(LogLevel.ERROR);
  });
});
