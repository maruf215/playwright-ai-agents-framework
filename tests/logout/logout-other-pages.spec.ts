// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Logout', () => {
  test('Logout from dashboard and from account details', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, accountDetailsPage, loginPage, user }) => {
    // 1. Click logout-button on each page.
    // Dashboard
    await dashboardPage.logout();
    await expect(loggedInPage).toHaveURL(/\/login\?loggedOut=1$/);
    await expect(loginPage.logoutMessage).toHaveText(messages.login.loggedOut);

    // Account details (sign in again first)
    await loginPage.login(user.username, user.password);
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await accountDetailsPage.goto(users.alice.accounts[0].id);
    await expect(accountDetailsPage.accountName).toHaveText(users.alice.accounts[0].name);
    await accountDetailsPage.logout();
    await expect(loggedInPage).toHaveURL(/\/login\?loggedOut=1$/);
    await expect(loginPage.logoutMessage).toHaveText(messages.login.loggedOut);
  });
});
