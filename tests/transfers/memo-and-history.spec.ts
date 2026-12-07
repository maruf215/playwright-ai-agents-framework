// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Transfer appears in account details with memo', { tag: ['@regression'] }, async ({ loggedInPage, transferPage, accountDetailsPage }) => {
    // 1. Transfer 1 with memo 'Rent', open destination account.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '1', memo: 'Rent' });
    await expect(transferPage.successMessage).toHaveText(/^Transfer of \$1\.00 complete\. Reference: TRF-\w+$/);

    await accountDetailsPage.goto(savings.id);

    const row = accountDetailsPage.transactionRows.filter({ hasText: 'Rent' });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('Rent');
    await expect(row).toContainText('$1.00');
  });
});
