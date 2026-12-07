// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Account details', () => {
  test('Transactions are listed newest first', { tag: ['@regression'] }, async ({ loggedInPage, transferPage, accountDetailsPage }) => {
    // 1. Make two transfers, open the account.
    await transferPage.goto();

    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '1' });
    await expect(transferPage.successMessage).toContainText('$1.00');
    const firstReference = (await transferPage.successMessage.textContent())?.match(/TRF-[A-Z0-9]{6}/)?.[0];

    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '2' });
    await expect(transferPage.successMessage).toContainText('$2.00');
    const secondReference = (await transferPage.successMessage.textContent())?.match(/TRF-[A-Z0-9]{6}/)?.[0];

    expect(firstReference).toBeDefined();
    expect(secondReference).toBeDefined();
    expect(secondReference).not.toBe(firstReference);

    await accountDetailsPage.goto(savings.id);
    await expect(accountDetailsPage.transactionRows).toHaveCount(2);

    // Latest reference is the first row
    await expect(accountDetailsPage.transactionRows.nth(0).getByRole('cell').nth(1)).toHaveText(secondReference!);
    await expect(accountDetailsPage.transactionRows.nth(1).getByRole('cell').nth(1)).toHaveText(firstReference!);
  });
});
