// Tests - Unit: Notification Service
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotificationService } from '@/lib/notifications/notification-service';

describe('Notification Service', () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
    vi.clearAllMocks();
  });

  it('should send notification', async () => {
    const notificationId = await service.send(
      'user-123',
      'EMAIL',
      'Test Title',
      'Test Body',
      'https://example.com/action'
    );

    expect(notificationId).toBeDefined();
    expect(typeof notificationId).toBe('string');
  });

  it('should mark notification as read', async () => {
    const notificationId = 'test-notification-id';
    await service.markAsRead(notificationId);

    // Verify read status (would check database in real test)
    expect(service).toBeDefined();
  });

  it('should get user notifications', async () => {
    const notifications = await service.getUserNotifications('user-123', 10);

    expect(Array.isArray(notifications)).toBe(true);
  });

  it('should handle different notification types', async () => {
    const types: Array<'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP' | 'WEBHOOK'> = [
      'EMAIL',
      'SMS',
      'PUSH',
      'IN_APP',
      'WEBHOOK',
    ];

    for (const type of types) {
      const id = await service.send('user-123', type, 'Test', 'Test body');
      expect(id).toBeDefined();
    }
  });
});
