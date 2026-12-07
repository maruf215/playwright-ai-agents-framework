// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { transferRequestBody } from '../../test-data/api';

const [checking, savings] = users.alice.accounts;

test.describe('Security', () => {
  test('Logged-out API calls return 401', { tag: ['@regression'] }, async ({ page }) => {
    // 1. Call each API without a session.
    const accounts = await page.request.get('/api/accounts');
    expect(accounts.status()).toBe(401);

    const me = await page.request.get('/api/me');
    expect(me.status()).toBe(401);

    const transfer = await page.request.post('/api/transfers', {
      data: transferRequestBody(checking.id, savings.id),
    });
    expect(transfer.status()).toBe(401);
  });
});
