// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Injection-style username is rejected safely', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    // 1. Submit username "<script>alert(1)</script>" and separately "' OR 1=1 --" with password 'x'.
    const dialogs: string[] = [];
    page.on('dialog', async (dialog) => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });

    for (const username of ['<script>alert(1)</script>', "' OR 1=1 --"]) {
      await loginPage.goto();
      await loginPage.login(username, 'x');

      await expect(loginPage.errorAlert).toHaveText(messages.login.invalid);
      await expect(page).toHaveURL(/\/login$/);
    }

    // No script execution
    expect(dialogs).toEqual([]);
  });
});
