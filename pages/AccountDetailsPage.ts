import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountDetailsPage extends BasePage {
  /** Card with the account's name, type, number and balance; hidden until loaded and on error. */
  readonly detailsCard: Locator;
  readonly accountName: Locator;
  readonly accountType: Locator;
  readonly accountNumber: Locator;
  readonly balance: Locator;
  /** Transactions table; hidden when the account has no transactions. */
  readonly transactionsTable: Locator;
  readonly transactionRows: Locator;
  readonly noTransactionsMessage: Locator;
  readonly errorAlert: Locator;
  readonly backLink: Locator;

  constructor(page: Page) {
    super(page);
    this.detailsCard = page.getByTestId('account-details');
    this.accountName = page.getByTestId('account-name');
    this.accountType = this.detailsCard.getByTestId('account-type');
    this.accountNumber = this.detailsCard.getByTestId('account-number');
    this.balance = this.detailsCard.getByTestId('account-balance');
    this.transactionsTable = page.getByTestId('transactions-table');
    this.transactionRows = page.getByTestId('transaction-row');
    this.noTransactionsMessage = page.getByTestId('no-transactions');
    this.errorAlert = page.getByTestId('account-error');
    this.backLink = page.getByRole('link', { name: 'Back to accounts' });
  }

  async goto(accountId: string): Promise<void> {
    await this.page.goto(`/account?id=${encodeURIComponent(accountId)}`);
  }

  /** Opens /account with no `id` query parameter. */
  async gotoWithoutId(): Promise<void> {
    await this.page.goto('/account');
  }
}
