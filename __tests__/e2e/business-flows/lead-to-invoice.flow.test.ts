// Tests - E2E Business Flow: Lead to Invoice
// v2.2.0-400K-CRUISE-CONTROL
// Playwright-based end-to-end business flow test

import { test, expect } from '@playwright/test';

/**
 * Business Flow: Lead → Qualified → Opportunity → Quote → Invoice
 * Tests complete end-to-end business process
 */
test.describe('Lead to Invoice Business Flow', () => {
  test('should complete full lead to invoice flow', async ({ page }) => {
    // Step 1: Create lead
    await page.goto('/leads/new');
    await page.fill('[name="name"]', 'Test Lead');
    await page.fill('[name="email"]', 'lead@example.com');
    await page.fill('[name="amount"]', '10000');
    await page.click('button[type="submit"]');

    await expect(page.locator('.lead-status')).toContainText('NEW');

    // Step 2: Qualify lead
    await page.click('button:has-text("Qualify")');
    await expect(page.locator('.lead-status')).toContainText('QUALIFIED');

    // Step 3: Create opportunity
    await page.click('button:has-text("Create Opportunity")');
    await expect(page.locator('.opportunity-stage')).toContainText('QUALIFIED');

    // Step 4: Create quote
    await page.click('button:has-text("Create Quote")');
    await page.fill('[name="lineItems[0].description"]', 'Service Item');
    await page.fill('[name="lineItems[0].quantity"]', '1');
    await page.fill('[name="lineItems[0].unitPrice"]', '10000');
    await page.click('button:has-text("Send Quote")');

    await expect(page.locator('.quote-status')).toContainText('SENT');

    // Step 5: Accept quote
    await page.click('button:has-text("Accept Quote")');
    await expect(page.locator('.quote-status')).toContainText('ACCEPTED');

    // Step 6: Verify invoice created
    await expect(page.locator('.invoice-status')).toContainText('SENT');
    await expect(page.locator('.invoice-total')).toContainText('$10,000');
  });

  test('should handle quote rejection gracefully', async ({ page }) => {
    // Create lead and quote
    await page.goto('/leads/new');
    await page.fill('[name="name"]', 'Test Lead');
    await page.fill('[name="email"]', 'lead@example.com');
    await page.click('button[type="submit"]');
    await page.click('button:has-text("Qualify")');
    await page.click('button:has-text("Create Quote")');
    await page.fill('[name="lineItems[0].description"]', 'Service');
    await page.fill('[name="lineItems[0].unitPrice"]', '10000');
    await page.click('button:has-text("Send Quote")');

    // Reject quote
    await page.click('button:has-text("Reject")');
    await page.fill('[name="rejectionReason"]', 'Price too high');
    await page.click('button:has-text("Confirm Rejection")');

    await expect(page.locator('.quote-status')).toContainText('REJECTED');
    await expect(page.locator('.opportunity-stage')).toContainText('LOST');
  });
});
