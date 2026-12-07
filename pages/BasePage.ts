import { type Locator, type Page } from '@playwright/test';

/** Shared header/navigation elements available on every authenticated page. */
export abstract class BasePage {
  readonly brandLink: Locator;
  readonly userName: Locator;
  readonly logoutButton: Locator;
  readonly accountsNavLink: Locator;
  readonly transferNavLink: Locator;

  protected constructor(readonly page: Page) {
    const nav = page.getByRole('navigation', { name: 'Main' });
    this.brandLink = page.getByRole('link', { name: 'Demo Bank' });
    this.userName = page.getByTestId('user-name');
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
    this.accountsNavLink = nav.getByRole('link', { name: 'Accounts' });
    this.transferNavLink = nav.getByRole('link', { name: 'Transfer' });
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.page.waitForURL(/\/login/);
  }
}
