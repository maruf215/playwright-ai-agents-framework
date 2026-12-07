// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Accounts dashboard', () => {
  test('Brand and Accounts links return to dashboard', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, transferPage }) => {
    // 1. From /transfer click 'Demo Bank' and 'Accounts'.
    await transferPage.goto();
    await transferPage.brandLink.click();
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.heading).toBeVisible();

    await transferPage.goto();
    await transferPage.accountsNavLink.click();
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.heading).toBeVisible();
  });
});
