// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Accounts dashboard', () => {
  test('Welcome name and header user name', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, dashboardPage, user }) => {
    // 1. Sign in via seed and view /dashboard.
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.welcomeName).toHaveText(user.fullName);
    await expect(dashboardPage.userName).toHaveText(user.fullName);
    await expect(dashboardPage.heading).toBeVisible();
  });
});
