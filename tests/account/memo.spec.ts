// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Account details', () => {
  test('Memo becomes the transaction description', { tag: ['@regression'] }, async ({ loggedInPage, transferPage, accountDetailsPage }) => {
    // 1. Transfer 1 with memo 'Rent' then open the destination account.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '1', memo: 'Rent' });
    await expect(transferPage.successMessage).toContainText('TRF-');

    await accountDetailsPage.goto(savings.id);
    await expect(accountDetailsPage.transactionRows).toHaveCount(1);
    await expect(accountDetailsPage.transactionRows.first().getByRole('cell').nth(2)).toHaveText('Rent');
  });
});
