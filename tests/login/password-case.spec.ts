// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Password is case-sensitive', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    // 1. Sign in with alice / 'password123!'.
    await loginPage.goto();
    await loginPage.login(users.alice.username, users.alice.password.toLowerCase());

    await expect(loginPage.errorAlert).toHaveText(messages.login.invalid);
    await expect(page).toHaveURL(/\/login$/);
  });
});
