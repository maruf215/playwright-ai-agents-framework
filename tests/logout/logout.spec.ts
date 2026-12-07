// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { messages } from '../../test-data/messages';

test.describe('Logout', () => {
  test('Logout from the transfer page', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, transferPage, loginPage }) => {
    // 1. Sign in via seed, go to /transfer, click logout-button.
    await transferPage.goto();
    await transferPage.logout();

    await expect(loggedInPage).toHaveURL(/\/login\?loggedOut=1$/);
    await expect(loginPage.logoutMessage).toBeVisible();
    await expect(loginPage.logoutMessage).toHaveText(messages.login.loggedOut);
  });
});
