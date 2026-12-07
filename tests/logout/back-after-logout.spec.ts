// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Logout', () => {
  test('Browser Back after logout lands on login', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, transferPage, loginPage }) => {
    // 1. Navigate dashboard -> transfer -> logout, then go back.
    await dashboardPage.transferNavLink.click();
    await expect(loggedInPage).toHaveURL(/\/transfer$/);
    await transferPage.logout();
    await expect(loggedInPage).toHaveURL(/\/login\?loggedOut=1$/);

    await loggedInPage.goBack();

    // NOTE: app briefly shows the old URL (/transfer) before redirecting to /login,
    // so the final URL is asserted with a retrying web-first assertion.
    await expect(loggedInPage).toHaveURL(/\/login$/);
    await expect(loginPage.heading).toBeVisible();

    // No protected data visible after the redirect.
    await expect(dashboardPage.accountRows).toHaveCount(0);
    await expect(dashboardPage.welcomeName).toBeHidden();
    await expect(dashboardPage.userName).toBeHidden();
  });
});
