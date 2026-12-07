// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Login', () => {
  test('Valid login as alice', { tag: ['@smoke', '@regression'] }, async ({ page, loginPage, dashboardPage }) => {
    // 1. Open /login logged out. Fill username-input 'alice', password-input 'Password123!', click login-button.
    await loginPage.goto();
    await loginPage.login(users.alice.username, users.alice.password);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.welcomeName).toHaveText(users.alice.fullName);
  });
});
