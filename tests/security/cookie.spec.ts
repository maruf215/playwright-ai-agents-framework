// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Security', () => {
  test('Session cookie flags', { tag: ['@regression'] }, async ({ loggedInPage, context }) => {
    // 1. Inspect cookies after login.
    const cookies = await context.cookies();
    const sid = cookies.find((cookie) => cookie.name === 'sid');

    expect(sid).toBeDefined();
    expect(sid?.httpOnly).toBe(true);
    expect(sid?.sameSite).toBe('Lax');

    // HttpOnly: the cookie is not readable from page scripts
    await expect(loggedInPage.locator('body')).toBeVisible();
    expect(await loggedInPage.evaluate(() => document.cookie)).not.toContain('sid=');
  });
});
