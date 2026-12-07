// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Both fields empty', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    // 1. Click login-button with both fields empty.
    await loginPage.goto();
    await loginPage.signInButton.click();

    await expect(loginPage.errorAlert).toHaveText(messages.login.required);
    await expect(page).toHaveURL(/\/login$/);
  });
});
