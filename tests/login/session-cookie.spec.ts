// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Login', () => {
  test('Session cookie is HttpOnly after login', { tag: ['@regression'] }, async ({ page, context, loginPage }) => {
    // 1. Sign in as alice and read context cookies.
    await loginPage.goto();
    await loginPage.login(users.alice.username, users.alice.password);
    await expect(page).toHaveURL(/\/dashboard$/);

    const cookies = await context.cookies();
    expect(cookies).toHaveLength(1);
    expect(cookies[0]).toMatchObject({ name: 'sid', httpOnly: true, sameSite: 'Lax' });

    // HttpOnly cookies are not readable from page scripts
    expect(await page.evaluate(() => document.cookie)).toBe('');
  });
});
