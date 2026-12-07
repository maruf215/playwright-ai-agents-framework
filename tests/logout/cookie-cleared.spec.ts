// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Logout', () => {
  test('Session cookie is cleared', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, context }) => {
    // Precondition: signed in, so a sid cookie exists.
    expect((await context.cookies()).map((c) => c.name)).toContain('sid');

    // 1. After logout read context cookies.
    await dashboardPage.logout();
    await expect(loggedInPage).toHaveURL(/\/login\?loggedOut=1$/);

    expect((await context.cookies()).map((c) => c.name)).not.toContain('sid');
    expect(await context.cookies()).toHaveLength(0);
  });
});
