// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { transferRequestBody } from '../../test-data/api';

const [checking, savings] = users.alice.accounts;

test.describe('Logout', () => {
  test('API rejected after logout', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage }) => {
    await dashboardPage.logout();

    // 1. Fetch /api/accounts, /api/me and POST /api/transfers.
    // The request context shares the browser context's cookies, so it is logged out.
    const accounts = await loggedInPage.request.get('/api/accounts');
    expect(accounts.status()).toBe(401);

    const me = await loggedInPage.request.get('/api/me');
    expect(me.status()).toBe(401);

    const transfer = await loggedInPage.request.post('/api/transfers', {
      data: transferRequestBody(checking.id, savings.id),
    });
    expect(transfer.status()).toBe(401);
  });
});
