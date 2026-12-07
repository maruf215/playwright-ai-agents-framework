// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Accounts dashboard', () => {
  test('Navigation to Transfer via nav and Make a transfer link', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, transferPage }) => {
    // 1. Click nav-transfer, return, click transfer-link.
    await dashboardPage.transferNavLink.click();
    await expect(loggedInPage).toHaveURL(/\/transfer$/);
    await expect(transferPage.heading).toBeVisible();

    await transferPage.accountsNavLink.click();
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.heading).toBeVisible();

    await dashboardPage.transferLink.click();
    await expect(loggedInPage).toHaveURL(/\/transfer$/);
    await expect(transferPage.heading).toBeVisible();
  });
});
