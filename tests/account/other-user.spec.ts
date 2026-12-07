// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [bobChecking] = users.bob.accounts;

test.describe('Account details', () => {
  test("Another user's account id is not accessible", { tag: ['@regression'] }, async ({ loggedInPage, accountDetailsPage }) => {
    // 1. As alice visit /account?id=acc-2001.
    await accountDetailsPage.goto(bobChecking.id);

    await expect(accountDetailsPage.errorAlert).toHaveText(messages.account.notFound);
    await expect(accountDetailsPage.detailsCard).toBeHidden();
  });
});
