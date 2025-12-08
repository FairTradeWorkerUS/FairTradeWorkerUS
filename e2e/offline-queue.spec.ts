// E2E Test: Offline Queue
// Tests offline request queuing and replay functionality

import { test, expect } from '@playwright/test';

test.describe('Offline Queue', () => {
  test('should queue POST requests when offline and replay when online', async ({ page, context }) => {
    // Navigate to app
    await page.goto('/');

    // Wait for page load
    await page.waitForLoadState('networkidle');

    // Go offline
    await context.setOffline(true);

    // Make a POST request (e.g., submit a job or create a bid)
    // This should be queued
    await page.click('[data-testid="create-job-button"]'); // Adjust selector
    await page.fill('[name="job-title"]', 'Test Job Offline');
    await page.click('[type="submit"]');

    // Verify offline banner appears
    await expect(page.locator('text=You\'re offline')).toBeVisible();

    // Verify request was queued (check IndexedDB or UI indicator)
    const queueSize = await page.evaluate(() => {
      return new Promise((resolve) => {
        const request = indexedDB.open('offlineQueue', 1);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction(['requests'], 'readonly');
          const store = transaction.objectStore('requests');
          const countRequest = store.count();
          countRequest.onsuccess = () => resolve(countRequest.result);
        };
      });
    });

    expect(queueSize).toBeGreaterThan(0);

    // Go online
    await context.setOffline(false);

    // Wait for sync toast/message
    await expect(page.locator('text=Syncing queued requests')).toBeVisible({ timeout: 10000 });

    // Wait for sync completion
    await expect(page.locator('text=All changes synced successfully')).toBeVisible({ timeout: 30000 });

    // Verify queue is empty
    const finalQueueSize = await page.evaluate(() => {
      return new Promise((resolve) => {
        const request = indexedDB.open('offlineQueue', 1);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction(['requests'], 'readonly');
          const store = transaction.objectStore('requests');
          const countRequest = store.count();
          countRequest.onsuccess = () => resolve(countRequest.result);
        };
      });
    });

    expect(finalQueueSize).toBe(0);
  });
});
