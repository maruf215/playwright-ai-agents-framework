// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [, savings] = users.alice.accounts;

test.describe('Account details', () => {
  test('Open an account from the dashboard and see details', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, dashboardPage, accountDetailsPage }) => {
    // 1. Click 'Rainy Day Savings' on the dashboard.
    await dashboardPage.openAccount(savings.name);

    await expect(loggedInPage).toHaveURL(new RegExp(`/account\\?id=${savings.id}$`));
    await expect(accountDetailsPage.accountName).toHaveText(savings.name);
    await expect(accountDetailsPage.accountType).toHaveText(savings.type);
    await expect(accountDetailsPage.accountNumber).toHaveText(savings.maskedNumber);
    await expect(accountDetailsPage.balance).toHaveText('$10,000.00');
    await expect(loggedInPage).toHaveTitle(`${savings.name} · Demo Bank`);
  });
});
