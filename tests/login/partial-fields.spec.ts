// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Username only, password only, whitespace-only username', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    // 1. Submit (a) alice with empty password, (b) empty username with a password, (c) username '   ' with a password.
    // Reload /login between attempts.
    const attempts = [
      { username: users.alice.username, password: '' },
      { username: '', password: users.alice.password },
      { username: '   ', password: users.alice.password },
    ];

    for (const { username, password } of attempts) {
      await loginPage.goto();
      await loginPage.login(username, password);

      await expect(loginPage.errorAlert).toHaveText(messages.login.required);
      await expect(page).toHaveURL(/\/login$/);
    }
  });
});
