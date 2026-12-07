// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Account details', () => {
  test('Transactions appear after a transfer with correct sign and description', { tag: ['@regression'] }, async ({ loggedInPage, transferPage, accountDetailsPage }) => {
    // 1. Transfer 10.50 from Checking to Savings, open each account.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '10.50' });
    await expect(transferPage.successMessage).toContainText('TRF-');

    // Checking row
    await accountDetailsPage.goto(checking.id);
    await expect(accountDetailsPage.transactionRows).toHaveCount(1);
    const checkingCells = accountDetailsPage.transactionRows.first().getByRole('cell');
    await expect(checkingCells.nth(0)).toHaveText(/^\d{1,2}\/\d{1,2}\/\d{4}$/);
    await expect(checkingCells.nth(1)).toHaveText(/^TRF-[A-Z0-9]{6}$/);
    await expect(checkingCells.nth(2)).toHaveText(`Transfer to ${savings.maskedNumber}`);
    await expect(checkingCells.nth(3)).toHaveText('-$10.50');

    // Savings row
    await accountDetailsPage.goto(savings.id);
    await expect(accountDetailsPage.transactionRows).toHaveCount(1);
    const savingsCells = accountDetailsPage.transactionRows.first().getByRole('cell');
    await expect(savingsCells.nth(0)).toHaveText(/^\d{1,2}\/\d{1,2}\/\d{4}$/);
    await expect(savingsCells.nth(1)).toHaveText(/^TRF-[A-Z0-9]{6}$/);
    await expect(savingsCells.nth(2)).toHaveText(`Transfer from ${checking.maskedNumber}`);
    await expect(savingsCells.nth(3)).toHaveText('$10.50');
  });
});
