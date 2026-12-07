// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { messages } from '../../test-data/messages';

test.describe('Account details', () => {
  test('Unknown account id', { tag: ['@regression'] }, async ({ loggedInPage, accountDetailsPage }) => {
    // 1. Visit /account?id=nope.
    await accountDetailsPage.goto('nope');

    await expect(accountDetailsPage.errorAlert).toHaveText(messages.account.notFound);
    await expect(accountDetailsPage.detailsCard).toBeHidden();
  });
});
