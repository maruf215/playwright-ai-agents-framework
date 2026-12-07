// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Login', () => {
  test('Username is trimmed and case-insensitive', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    // 1. Sign in with username '  ALICE ' and password 'Password123!'.
    await loginPage.goto();
    await loginPage.login(`  ${users.alice.username.toUpperCase()} `, users.alice.password);

    await expect(page).toHaveURL(/\/dashboard$/);
  });
});
