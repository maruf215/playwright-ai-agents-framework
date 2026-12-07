// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Logout', () => {
  test('Plain /login shows no signed-out message', { tag: ['@regression'] }, async ({ loginPage }) => {
    // 1. Open /login.
    await loginPage.goto();

    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.logoutMessage).toBeHidden();
  });
});
