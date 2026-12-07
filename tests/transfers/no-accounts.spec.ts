// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { messages } from '../../test-data/messages';

test.describe('Transfers', () => {
  test('No accounts selected', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Submit with both selects on 'Select an account'.
    await transferPage.goto();
    await transferPage.submitButton.click();

    await expect(transferPage.fromError).toHaveText(messages.transfer.fromRequired);
    await expect(transferPage.toError).toHaveText(messages.transfer.toRequired);
    await expect(transferPage.successMessage).toBeHidden();
  });
});
