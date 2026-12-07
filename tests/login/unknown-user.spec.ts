// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Unknown user gives the same message', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    // 1. Sign in with nobody / Password123!.
    await loginPage.goto();
    await loginPage.login('nobody', users.alice.password);

    // Same message as a wrong password (no user enumeration)
    await expect(loginPage.errorAlert).toHaveText(messages.login.invalid);
    await expect(page).toHaveURL(/\/login$/);
  });
});
