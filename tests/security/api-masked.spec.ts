// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Security', () => {
  test('API does not expose full numbers', { tag: ['@regression'] }, async ({ loggedInPage }) => {
    // 1. Fetch /api/accounts while logged in.
    const response = await loggedInPage.request.get('/api/accounts');
    expect(response.status()).toBe(200);

    const accounts = await response.json();
    expect(accounts).toHaveLength(users.alice.accounts.length);

    for (const [index, account] of accounts.entries()) {
      // Only maskedNumber is exposed, with ****NNNN values
      expect(account.maskedNumber).toBe(users.alice.accounts[index].maskedNumber);
      expect(account.maskedNumber).toMatch(/^\*{4}\d{4}$/);
      expect(Object.keys(account)).not.toContain('number');
      expect(Object.keys(account)).not.toContain('accountNumber');
    }
    expect(JSON.stringify(accounts)).not.toMatch(/\d{9,}/);
  });
});
