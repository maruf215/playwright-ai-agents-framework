// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { messages } from '../../test-data/messages';

test.describe('Account details', () => {
  test('Missing id parameter', { tag: ['@regression'] }, async ({ loggedInPage, accountDetailsPage }) => {
    test.fail(); // Known defect: /account without an id shows a blank page with "$NaN" balance and title "undefined · Demo Bank" instead of "Account not found."

    // 1. Visit /account without id.
    await accountDetailsPage.gotoWithoutId();

    // NOTE: app currently shows a blank name, '$NaN' balance, title 'undefined · Demo Bank' and no error;
    // the expected result stays the 'Account not found.' error.
    await expect(accountDetailsPage.errorAlert).toHaveText(messages.account.notFound);
    await expect(accountDetailsPage.detailsCard).toBeHidden();
  });
});
