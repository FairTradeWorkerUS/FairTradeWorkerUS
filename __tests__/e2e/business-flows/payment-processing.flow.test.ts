// Tests - E2E Business Flow: Payment Processing
// v2.2.0-400K-CRUISE-CONTROL
// Playwright-based end-to-end payment flow test

import { test, expect } from '@playwright/test';

/**
 * Business Flow: Invoice → Payment → Escrow Release → Loyalty Credit
 */
test.describe('Payment Processing Business Flow', () => {
  test('should process payment and release escrow', async ({ page }) => {
    // Step 1: Navigate to invoice
    await page.goto('/invoices/123');
    await expect(page.locator('.invoice-status')).toContainText('SENT');

    // Step 2: Initiate payment
    await page.click('button:has-text("Pay Now")');
    await page.fill('[name="cardNumber"]', '4242424242424242');
    await page.fill('[name="expiry"]', '12/25');
    await page.fill('[name="cvc"]', '123');
    await page.click('button:has-text("Submit Payment")');

    // Step 3: Wait for processing
    await expect(page.locator('.payment-status')).toContainText('PROCESSING', {
      timeout: 5000,
    });

    // Step 4: Verify payment completed
    await expect(page.locator('.payment-status')).toContainText('COMPLETED', {
      timeout: 10000,
    });

    // Step 5: Verify invoice marked as paid
    await expect(page.locator('.invoice-status')).toContainText('PAID');

    // Step 6: Verify escrow released
    await expect(page.locator('.escrow-status')).toContainText('RELEASED');

    // Step 7: Verify loyalty points credited
    await page.goto('/loyalty');
    await expect(page.locator('.loyalty-balance')).toContainText('50'); // Example: 1 point per dollar
  });

  test('should handle payment failure gracefully', async ({ page }) => {
    await page.goto('/invoices/123');
    await page.click('button:has-text("Pay Now")');
    
    // Use test card that will fail
    await page.fill('[name="cardNumber"]', '4000000000000002');
    await page.fill('[name="expiry"]', '12/25');
    await page.fill('[name="cvc"]', '123');
    await page.click('button:has-text("Submit Payment")');

    // Verify error handling
    await expect(page.locator('.payment-error')).toBeVisible();
    await expect(page.locator('.invoice-status')).toContainText('SENT');
  });
});
