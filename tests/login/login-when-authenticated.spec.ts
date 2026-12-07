// spec: specs/login.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Login', () => {
  test('Authenticated user visiting /login or / is redirected to /dashboard', { tag: ['@regression'] }, async ({ loggedInPage }) => {
    // 1. Using loggedInPage, navigate to /login, then to /.
    for (const url of ['/login', '/']) {
      await loggedInPage.goto(url);
      await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    }
  });
});
