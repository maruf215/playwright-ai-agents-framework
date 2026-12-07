import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly heading: Locator;
  readonly welcomeName: Locator;
  readonly accountsTable: Locator;
  readonly accountRows: Locator;
  readonly transferLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Your accounts' });
    this.welcomeName = page.getByTestId('welcome-name');
    this.accountsTable = page.getByTestId('accounts-table');
    this.accountRows = page.getByTestId('account-row');
    this.transferLink = page.getByRole('link', { name: 'Make a transfer' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
  }

  /** Row for an account, located by its visible account name. */
  accountRow(accountName: string): Locator {
    return this.accountRows.filter({ has: this.page.getByRole('link', { name: accountName, exact: true }) });
  }

  accountNumber(accountName: string): Locator {
    return this.accountRow(accountName).getByTestId('account-number');
  }

  accountBalance(accountName: string): Locator {
    return this.accountRow(accountName).getByTestId('account-balance');
  }

  async openAccount(accountName: string): Promise<void> {
    await this.page.getByRole('link', { name: accountName, exact: true }).click();
  }
}
