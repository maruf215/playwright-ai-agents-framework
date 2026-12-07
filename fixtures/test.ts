import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage, DashboardPage, AccountDetailsPage, TransferPage } from '../pages';
import { defaultUser, type TestUser } from '../test-data/users';

type Options = {
  /** User the `loggedInPage` fixture signs in as. Override per file/describe with test.use({ user: users.bob }). */
  user: TestUser;
};

type Fixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  accountDetailsPage: AccountDetailsPage;
  transferPage: TransferPage;
  /** A page already signed in as `user` and showing the accounts dashboard. */
  loggedInPage: Page;
};

export const test = base.extend<Options & Fixtures>({
  user: [defaultUser, { option: true }],

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  accountDetailsPage: async ({ page }, use) => {
    await use(new AccountDetailsPage(page));
  },
  transferPage: async ({ page }, use) => {
    await use(new TransferPage(page));
  },

  loggedInPage: async ({ page, user }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await page.waitForURL('**/dashboard');
    await expect(page.getByRole('heading', { name: 'Your accounts' })).toBeVisible();
    await use(page);
  },
});

export { expect };
