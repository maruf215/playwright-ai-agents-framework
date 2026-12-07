// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Security', () => {
  test('Forged sid cookie treated as logged out', { tag: ['@regression'] }, async ({ page, context, loginPage }) => {
    // 1. Set sid=abc and visit /dashboard.
    await context.addCookies([{ name: 'sid', value: 'abc', domain: 'localhost', path: '/' }]);

    await page.goto('/dashboard');

    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.heading).toBeVisible();

    // API also rejects the forged session
    const me = await page.request.get('/api/me');
    expect(me.status()).toBe(401);
  });
});
