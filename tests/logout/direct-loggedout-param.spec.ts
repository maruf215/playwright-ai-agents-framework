// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Logout', () => {
  test('Signed-out message appears with direct ?loggedOut=1', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    test.fail(); // Known defect: /login?loggedOut=1 opened directly shows "You have been signed out." without a real logout

    // 1. Fresh context, open /login?loggedOut=1.
    await page.goto('/login?loggedOut=1');
    await expect(loginPage.heading).toBeVisible();

    // NOTE: app currently shows "You have been signed out." because the message is driven only by the query string;
    // the expected result is that the message appears only after a real logout.
    await expect(loginPage.logoutMessage).toBeHidden();
  });
});
