// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Security', () => {
  test('Logged-out visit to protected routes redirects to /login', { tag: ['@smoke', '@regression'] }, async ({ page, loginPage }) => {
    // 1. After logout, visit each URL.
    // A fresh page has no session, which is equivalent to a logged-out user.
    const urls = ['/dashboard', '/transfer', `/account?id=${users.alice.accounts[0].id}`, '/'];

    for (const url of urls) {
      await page.goto(url);
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.heading).toBeVisible();
    }
  });
});
