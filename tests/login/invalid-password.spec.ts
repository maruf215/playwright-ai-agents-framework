// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users, invalidCredentials } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Invalid password', { tag: ['@smoke', '@regression'] }, async ({ page, loginPage }) => {
    // 1. Sign in with alice / WrongPassword!.
    await loginPage.goto();
    await loginPage.login(users.alice.username, invalidCredentials.password);

    await expect(loginPage.errorAlert).toHaveText(messages.login.invalid);
    await expect(page).toHaveURL(/\/login$/);
  });
});
