// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Login', () => {
  test('Password field is masked', { tag: ['@regression'] }, async ({ loginPage }) => {
    // 1. Inspect password-input type attribute.
    await loginPage.goto();

    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });
});
