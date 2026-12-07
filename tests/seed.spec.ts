import { test, expect } from '../fixtures/test';

/**
 * Seed test for the Playwright Test Agents (planner / generator / healer).
 * It bootstraps the environment: opens the Demo Bank app and signs in via the
 * `loggedInPage` fixture. Generated tests should import `test` and `expect`
 * from '../fixtures/test' and reuse the page objects in pages/.
 */
test.describe('Seed', () => {
  test('seed @smoke', async ({ loggedInPage, dashboardPage, user }) => {
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.welcomeName).toHaveText(user.fullName);
    await expect(dashboardPage.accountRows).toHaveCount(user.accounts.length);
  });
});
