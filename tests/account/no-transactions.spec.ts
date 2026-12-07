// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking] = users.alice.accounts;

test.describe('Account details', () => {
  test('Fresh account shows empty transactions state', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, accountDetailsPage }) => {
    // 1. Open an account before any transfers.
    await dashboardPage.openAccount(checking.name);

    await expect(accountDetailsPage.accountName).toHaveText(checking.name);
    await expect(accountDetailsPage.noTransactionsMessage).toHaveText(messages.account.noTransactions);
    await expect(accountDetailsPage.transactionsTable).toBeHidden();
    await expect(accountDetailsPage.transactionRows).toHaveCount(0);
  });
});
