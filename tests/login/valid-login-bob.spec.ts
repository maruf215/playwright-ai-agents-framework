// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Login', () => {
  test('Valid login as bob', { tag: ['@regression'] }, async ({ page, loginPage, dashboardPage }) => {
    // 1. Sign in with bob / Password456!.
    await loginPage.goto();
    await loginPage.login(users.bob.username, users.bob.password);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.welcomeName).toHaveText(users.bob.fullName);
  });
});
