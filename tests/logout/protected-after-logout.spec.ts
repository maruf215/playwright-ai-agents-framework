// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Logout', () => {
  test('Protected URLs after logout redirect to login', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, loginPage }) => {
    await dashboardPage.logout();

    // 1. Visit /dashboard, /transfer, /account?id=acc-1001, /.
    const urls = ['/dashboard', '/transfer', `/account?id=${users.alice.accounts[0].id}`, '/'];

    for (const url of urls) {
      await loggedInPage.goto(url);
      await expect(loggedInPage).toHaveURL(/\/login$/);
      await expect(loginPage.heading).toBeVisible();
    }
  });
});
