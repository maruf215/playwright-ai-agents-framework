// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users, invalidCredentials } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Error message clears on resubmit; Enter key submits', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    // 1. Trigger an invalid login, then enter valid credentials and press Enter in the password field.
    await loginPage.goto();
    await loginPage.login(users.alice.username, invalidCredentials.password);
    await expect(loginPage.errorAlert).toHaveText(messages.login.invalid);

    await loginPage.passwordInput.fill(users.alice.password);
    await loginPage.passwordInput.press('Enter');

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(loginPage.errorAlert).toBeHidden();
  });
});
